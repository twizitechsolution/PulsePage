import { NextResponse } from "next/server";
import { getPlatformSettings } from "@/lib/settings";

export async function GET() {
  const s = await getPlatformSettings();
  return NextResponse.json({
    email: s.supportEmail || "support@pulsepage.io",
    phone: s.supportPhone || "",
    whatsapp: s.supportWhatsapp || "",
    telegram: s.supportTelegram || "",
  });
}
