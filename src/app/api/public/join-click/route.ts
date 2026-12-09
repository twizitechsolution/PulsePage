import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSecret, randomToken } from "@/lib/crypto";
import { createTrackedInviteLink } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const pageId = body?.pageId;
  const visitorId = body?.visitorId;
  if (!pageId || !visitorId) {
    return NextResponse.json({ error: "Missing pageId or visitorId" }, { status: 400 });
  }

  const page = await prisma.landingPage.findFirst({
    where: { id: pageId, status: "PUBLISHED" },
    include: { connection: true },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const clickToken = randomToken(16);
  const ua = req.headers.get("user-agent");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;

  let inviteLink: string | null = null;
  if (page.trackingMode === "TELEGRAM" && page.connection) {
    try {
      const botToken = decryptSecret(page.connection.botTokenEncrypted);
      const res = await createTrackedInviteLink(botToken, page.connection.telegramChatId, clickToken);
      if (res.ok && res.result?.invite_link) {
        inviteLink = res.result.invite_link;
      }
    } catch {
      // Fallback if Telegram API is unreachable in test
    }
    if (!inviteLink && page.connection.telegramChatId.startsWith("@")) {
      inviteLink = `https://t.me/${page.connection.telegramChatId.slice(1)}`;
    }
  }

  // Record JOIN_CLICK separately — NEVER sends a Meta conversion event!
  const event = await prisma.trackingEvent.create({
    data: {
      pageId: page.id,
      connectionId: page.connectionId,
      visitorId: String(visitorId).slice(0, 64),
      eventType: "JOIN_CLICK",
      clickToken,
      inviteLink,
      utmSource: body?.utmSource ? String(body.utmSource).slice(0, 100) : null,
      utmMedium: body?.utmMedium ? String(body.utmMedium).slice(0, 100) : null,
      utmCampaign: body?.utmCampaign ? String(body.utmCampaign).slice(0, 100) : null,
      ipAddress: ip,
      userAgent: ua?.slice(0, 250) || null,
      fbp: body?.fbp ? String(body.fbp).slice(0, 120) : null,
      fbc: body?.fbc ? String(body.fbc).slice(0, 120) : null,
    },
  });

  return NextResponse.json({
    ok: true,
    clickToken: event.clickToken,
    inviteLink: event.inviteLink,
  });
}
