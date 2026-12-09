import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/crypto";
import { createSession, hashPassword, logAudit, setSessionCookie } from "@/lib/auth";
import { signupSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const otp = await prisma.otpCode.findFirst({
    where: {
      email,
      purpose: "SIGNUP",
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otp || otp.codeHash !== sha256Hex(parsed.data.code)) {
    if (otp) {
      await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    }
    return NextResponse.json({ error: "Invalid or expired 6-digit verification code." }, { status: 400 });
  }

  await prisma.otpCode.update({ where: { id: otp.id }, data: { usedAt: new Date() } });

  const passwordHash = await hashPassword(parsed.data.password);
  const displayName = parsed.data.name || email.split("@")[0];

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        name: displayName,
        phone: parsed.data.phone || null,
        passwordHash,
        emailVerified: true,
      },
    });
    const workspace = await tx.workspace.create({
      data: {
        name: `${displayName}'s Workspace`,
        planTier: "FREE",
        members: {
          create: {
            userId: user.id,
            role: "OWNER",
          },
        },
      },
    });
    return { user, workspace };
  });

  const session = await createSession(created.user.id, req);
  await setSessionCookie(session.rawToken, session.expiresAt);
  await logAudit({
    workspaceId: created.workspace.id,
    userId: created.user.id,
    action: "USER_SIGNUP",
    entityType: "User",
    entityId: created.user.id,
  });

  return NextResponse.json({
    user: {
      id: created.user.id,
      email: created.user.email,
      name: created.user.name,
      isAdmin: created.user.isAdmin,
    },
    csrf: session.csrfToken,
  });
}
