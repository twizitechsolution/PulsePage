import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";
import { approveTelegramJoinRequest } from "@/lib/telegram";
import { enqueueMetaCapiDelivery } from "@/lib/queue";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ connectionId: string }> },
) {
  const { connectionId } = await params;
  const conn = await prisma.trackingConnection.findUnique({
    where: { id: connectionId },
    include: { pages: { take: 1, include: { subdomain: true } } },
  });
  if (!conn) return NextResponse.json({ error: "Connection not found" }, { status: 404 });

  const secretHeader = req.headers.get("x-telegram-bot-api-secret-token");
  if (secretHeader && secretHeader !== conn.webhookSecret) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const update = await req.json().catch(() => null);
  const joinReq = update?.chat_join_request;
  if (!joinReq) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const tgUserId = String(joinReq.from?.id || "");
  const tgUsername = joinReq.from?.username || null;
  const inviteUrl: string | undefined = joinReq.invite_link?.invite_link;

  // Match invite link back to the original JOIN_CLICK event for attribution
  const matchedClick = inviteUrl
    ? await prisma.trackingEvent.findFirst({
        where: { inviteLink: inviteUrl, eventType: "JOIN_CLICK" },
        orderBy: { createdAt: "desc" },
      })
    : null;

  const pageId = matchedClick?.pageId || conn.pages[0]?.id;
  if (!pageId) {
    return NextResponse.json({ ok: true, skipped: "no_page" });
  }

  // Deduplicate repeat requests if countRepeats is disabled
  let isRepeat = false;
  if (!conn.countRepeats && tgUserId) {
    const prior = await prisma.trackingEvent.findFirst({
      where: {
        connectionId: conn.id,
        telegramUserId: tgUserId,
        eventType: "JOIN_REQUEST",
      },
    });
    if (prior) isRepeat = true;
  }

  const joinRequestEvent = await prisma.trackingEvent.create({
    data: {
      pageId,
      connectionId: conn.id,
      visitorId: matchedClick?.visitorId || `tg_${tgUserId}`,
      eventType: "JOIN_REQUEST",
      inviteLink: inviteUrl || null,
      telegramUserId: tgUserId || null,
      telegramUsername: tgUsername,
      utmSource: matchedClick?.utmSource || null,
      utmMedium: matchedClick?.utmMedium || null,
      utmCampaign: matchedClick?.utmCampaign || null,
      deviceType: matchedClick?.deviceType || null,
      ipAddress: matchedClick?.ipAddress || null,
      userAgent: matchedClick?.userAgent || null,
      fbp: matchedClick?.fbp || null,
      fbc: matchedClick?.fbc || null,
    },
  });

  // Auto-approve join request if enabled and record CONFIRMED_JOIN separately
  if (conn.autoApprove && tgUserId) {
    try {
      const botToken = decryptSecret(conn.botTokenEncrypted);
      const approved = await approveTelegramJoinRequest(botToken, conn.telegramChatId, tgUserId);
      if (approved.ok) {
        await prisma.trackingEvent.create({
          data: {
            pageId,
            connectionId: conn.id,
            visitorId: joinRequestEvent.visitorId,
            eventType: "CONFIRMED_JOIN",
            telegramUserId: tgUserId,
            telegramUsername: tgUsername,
          },
        });
      }
    } catch {
      // Non-fatal in test/offline mode
    }
  }

  // Dispatch Meta Conversions API event with deduplication eventId
  const dedupeEventId = `pp_${joinRequestEvent.id}`;
  const conv = await prisma.conversionEvent.create({
    data: {
      trackingEventId: joinRequestEvent.id,
      eventId: dedupeEventId,
      pixelId: conn.metaPixelId,
      eventName: conn.conversionEvent,
      status: isRepeat ? "SKIPPED" : "PENDING",
      errorMessage: isRepeat ? "Duplicate Telegram user (countRepeats disabled)" : null,
    },
  });

  if (!isRepeat) {
    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const sourceUrl = conn.pages[0]
      ? `${appUrl}/p/${conn.pages[0].subdomain.name}/${conn.pages[0].slug}`
      : appUrl;
    await enqueueMetaCapiDelivery(conv.id, sourceUrl);
  }

  return NextResponse.json({
    ok: true,
    joinRequestEventId: joinRequestEvent.id,
    conversionEventId: conv.id,
    status: conv.status,
  });
}
