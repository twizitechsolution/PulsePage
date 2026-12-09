import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";
import { verifyTelegramBotAndChannel } from "@/lib/telegram";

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
