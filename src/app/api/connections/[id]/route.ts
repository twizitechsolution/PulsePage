import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import { verifyTelegramBotAndChannel } from "@/lib/telegram";
import { connectionSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  const existing = await prisma.trackingConnection.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!existing) return NextResponse.json({ error: "Connection not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = connectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const updated = await prisma.trackingConnection.update({
    where: { id: existing.id },
    data: {
      label: parsed.data.label,
      telegramChatId: parsed.data.telegramChatId,
      ...(parsed.data.botToken ? { botTokenEncrypted: encryptSecret(parsed.data.botToken) } : {}),
      metaPixelId: parsed.data.metaPixelId,
      ...(parsed.data.metaToken ? { metaTokenEncrypted: encryptSecret(parsed.data.metaToken) } : {}),
      testEventCode: parsed.data.testEventCode || null,
      conversionEvent: parsed.data.conversionEvent,
      countRepeats: parsed.data.countRepeats,
      autoApprove: parsed.data.autoApprove,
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
      lastCheckError: true,
    },
  });

  return NextResponse.json({ connection: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  await prisma.trackingConnection.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });

  return NextResponse.json({ ok: true });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  const conn = await prisma.trackingConnection.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!conn) return NextResponse.json({ error: "Connection not found" }, { status: 404 });

  const botToken = decryptSecret(conn.botTokenEncrypted);
  const check = await verifyTelegramBotAndChannel(botToken, conn.telegramChatId);

  await prisma.trackingConnection.update({
    where: { id: conn.id },
    data: {
      isVerified: check.ok,
      botUsername: check.botUsername ?? conn.botUsername,
      lastCheckError: check.error ?? null,
    },
  });

  if (!check.ok) {
    return NextResponse.json({ ok: false, error: check.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, botUsername: check.botUsername });
}
