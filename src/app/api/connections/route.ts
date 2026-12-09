import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptSecret, randomToken } from "@/lib/crypto";
import { connectionSchema } from "@/lib/validation";
import { setTelegramWebhook, verifyTelegramBotAndChannel } from "@/lib/telegram";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const connections = await prisma.trackingConnection.findMany({
    where: { workspaceId: auth.workspace.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      label: true,
      telegramChatId: true,
      botUsername: true,
      metaPixelId: true,
      testEventCode: true,
      conversionEvent: true,
      countRepeats: true,
      autoApprove: true,
      isVerified: true,
      lastCheckError: true,
      createdAt: true,
      _count: { select: { pages: true } },
    },
  });

  return NextResponse.json({ connections });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = connectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  if (!parsed.data.botToken || !parsed.data.metaToken) {
    return NextResponse.json(
      { error: "Both Telegram Bot Token and Meta Conversions API Token are required." },
      { status: 400 },
    );
  }

  let isVerified = false;
  let botUsername: string | null = null;
  let lastCheckError: string | null = null;

  // Verify live Telegram bot + channel admin rights unless skipVerify is passed in local/offline test
  if (!body?.skipLiveCheck) {
    try {
      const check = await verifyTelegramBotAndChannel(parsed.data.botToken, parsed.data.telegramChatId);
      isVerified = check.ok;
      botUsername = check.botUsername ?? null;
      lastCheckError = check.error ?? null;
      if (!check.ok) {
        return NextResponse.json({ error: check.error || "Telegram bot verification failed." }, { status: 400 });
      }
    } catch {
      lastCheckError = "Could not reach Telegram API";
    }
  }

  const webhookSecret = randomToken(24);
  const conn = await prisma.trackingConnection.create({
    data: {
      workspaceId: auth.workspace.id,
      label: parsed.data.label,
      telegramChatId: parsed.data.telegramChatId,
      botTokenEncrypted: encryptSecret(parsed.data.botToken),
      botUsername,
      webhookSecret,
      metaPixelId: parsed.data.metaPixelId,
      metaTokenEncrypted: encryptSecret(parsed.data.metaToken),
      testEventCode: parsed.data.testEventCode || null,
      conversionEvent: parsed.data.conversionEvent,
      countRepeats: parsed.data.countRepeats,
      autoApprove: parsed.data.autoApprove,
      isVerified,
      lastCheckError,
    },
    select: {
      id: true,
      label: true,
      telegramChatId: true,
      botUsername: true,
      metaPixelId: true,
      testEventCode: true,
      conversionEvent: true,
      countRepeats: true,
      autoApprove: true,
      isVerified: true,
      createdAt: true,
    },
  });

  if (body?.replaceWebhook !== false && !body?.skipLiveCheck) {
    const appUrl = process.env.APP_URL || "http://localhost:3000";
    if (appUrl.startsWith("https://")) {
      await setTelegramWebhook(
        parsed.data.botToken,
        `${appUrl}/api/webhooks/telegram/${conn.id}`,
        webhookSecret,
      ).catch(() => {});
    }
  }

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "CONNECTION_CREATED",
    entityType: "TrackingConnection",
    entityId: conn.id,
    metadata: { label: conn.label, event: conn.conversionEvent },
  });

  return NextResponse.json({ connection: conn }, { status: 201 });
}
