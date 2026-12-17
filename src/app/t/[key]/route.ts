import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSecret, randomToken } from "@/lib/crypto";
import { createTrackedInviteLink } from "@/lib/telegram";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  const cleanKey = String(key || "").trim();
  if (!cleanKey || cleanKey.length > 64) {
    return new NextResponse("Invalid tracking link.", { status: 400 });
  }

  // Find published page matching smartTrackingCode or smartTrackingKey ending with /t/<key>
  let page = await prisma.landingPage.findFirst({
    where: {
      status: "PUBLISHED",
      pageSettings: { path: ["smartTrackingCode"], equals: cleanKey },
    },
    include: { connection: true, subdomain: true },
  });

  if (!page) {
    const candidates = await prisma.landingPage.findMany({
      where: { status: "PUBLISHED" },
      include: { connection: true, subdomain: true },
      take: 100,
    });
    page =
      candidates.find((p) => {
        const ps = (p.pageSettings || {}) as Record<string, unknown>;
        const stKey = String(ps.smartTrackingKey || "");
        return stKey === cleanKey || stKey.endsWith(`/t/${cleanKey}`);
      }) || null;
  }

  if (!page) {
    return new NextResponse("Tracking link not found or page is not published.", { status: 404 });
  }

  const qs = req.nextUrl.searchParams;
  const cookieVid = req.cookies.get("pp_vid")?.value;
  const visitorId = (cookieVid || `v_${randomToken(8)}`).slice(0, 64);
  const fbp = req.cookies.get("_fbp")?.value?.slice(0, 120) || null;
  const fbclid = qs.get("fbclid");
  const fbc =
    req.cookies.get("_fbc")?.value?.slice(0, 120) ||
    (fbclid ? `fb.1.${Date.now()}.${fbclid}`.slice(0, 120) : null);

  const clickToken = randomToken(16);
  const ua = req.headers.get("user-agent")?.slice(0, 250) || null;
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
      // Fallback if Telegram API is unreachable
    }
    if (!inviteLink && page.connection.telegramChatId.startsWith("@")) {
      inviteLink = `https://t.me/${page.connection.telegramChatId.slice(1)}`;
    }
  }

  await prisma.trackingEvent.create({
    data: {
      pageId: page.id,
      connectionId: page.connectionId,
      visitorId,
      eventType: "JOIN_CLICK",
      clickToken,
      inviteLink,
      utmSource: qs.get("utm_source")?.slice(0, 100) || null,
      utmMedium: qs.get("utm_medium")?.slice(0, 100) || null,
      utmCampaign: qs.get("utm_campaign")?.slice(0, 100) || null,
      ipAddress: ip,
      userAgent: ua,
      fbp,
      fbc,
    },
  });

  if (inviteLink) {
    const res = NextResponse.redirect(inviteLink, 302);
    if (!cookieVid) {
      res.cookies.set("pp_vid", visitorId, { path: "/", maxAge: 60 * 60 * 24 * 90, sameSite: "lax" });
    }
    return res;
  }

  return new NextResponse(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Telegram Channel Not Connected</title></head><body style="font-family:system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#faf8f5;color:#18181b;margin:0;padding:24px;text-align:center"><div style="max-width:420px;background:#fff;padding:32px;border-radius:16px;border:1px solid #e4e4e7"><h2 style="margin:0 0 8px;font-size:18px">Telegram channel not connected</h2><p style="margin:0;font-size:14px;color:#52525b">Enable Smart Tracking and connect your Telegram channel in the page editor, then publish again.</p></div></body></html>`,
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
