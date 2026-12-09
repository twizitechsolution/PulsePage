import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function detectDevice(ua: string | null): string {
  if (!ua) return "desktop";
  if (/ipad|tablet|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "mobile";
  return "desktop";
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const pageId = body?.pageId;
  const visitorId = body?.visitorId;
  if (!pageId || !visitorId) {
    return NextResponse.json({ error: "Missing pageId or visitorId" }, { status: 400 });
  }

  const page = await prisma.landingPage.findFirst({
    where: { id: pageId, status: "PUBLISHED" },
    select: { id: true, connectionId: true },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const ua = req.headers.get("user-agent");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;

  await prisma.trackingEvent.create({
    data: {
      pageId: page.id,
      connectionId: page.connectionId,
      visitorId: String(visitorId).slice(0, 64),
      eventType: "PAGE_VIEW",
      utmSource: body?.utmSource ? String(body.utmSource).slice(0, 100) : null,
      utmMedium: body?.utmMedium ? String(body.utmMedium).slice(0, 100) : null,
      utmCampaign: body?.utmCampaign ? String(body.utmCampaign).slice(0, 100) : null,
      deviceType: detectDevice(ua),
      ipAddress: ip,
      userAgent: ua?.slice(0, 250) || null,
      fbp: body?.fbp ? String(body.fbp).slice(0, 120) : null,
      fbc: body?.fbc ? String(body.fbc).slice(0, 120) : null,
    },
  });

  return NextResponse.json({ ok: true });
}
