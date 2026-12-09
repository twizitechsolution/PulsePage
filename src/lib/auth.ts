import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { randomToken, sha256Hex } from "./crypto";

export const SESSION_COOKIE_NAME = "pp_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, req?: NextRequest) {
  const rawToken = randomToken(32);
  const tokenHash = sha256Hex(rawToken);
  const csrfToken = randomToken(24);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      csrfToken,
      ipAddress: req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      userAgent: req?.headers.get("user-agent")?.slice(0, 250) || null,
      expiresAt,
    },
  });

  return { rawToken, csrfToken, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export interface AuthContext {
  user: {
    id: string;
    email: string;
    name: string;
    phone: string | null;
    emailVerified: boolean;
    isAdmin: boolean;
  };
  workspace: {
    id: string;
    name: string;
    planTier: "FREE" | "STARTER" | "GROWTH" | "PRO";
    trialStartedAt: Date | null;
    trialEndsAt: Date | null;
    trialUsed: boolean;
    planExpiresAt: Date | null;
    agencyWalletUsd: number;
  };
  role: string;
  csrfToken: string;
  sessionId: string;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256Hex(rawToken) },
    include: {
      user: {
        include: {
          memberships: {
            include: { workspace: true },
            orderBy: { createdAt: "asc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    return null;
  }

  const membership = session.user.memberships[0];
  if (!membership) return null;

  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      phone: session.user.phone,
      emailVerified: session.user.emailVerified,
      isAdmin: session.user.isAdmin,
    },
    workspace: membership.workspace,
    role: membership.role,
    csrfToken: session.csrfToken,
    sessionId: session.id,
  };
}

export function verifyCsrf(req: NextRequest, expectedToken: string): boolean {
  const headerToken = req.headers.get("x-csrf-token");
  return Boolean(headerToken && headerToken === expectedToken);
}

export async function logAudit(params: {
  workspaceId?: string | null;
  userId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  await prisma.auditLog
    .create({
      data: {
        workspaceId: params.workspaceId ?? null,
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        metadata: (params.metadata ?? {}) as object,
        ipAddress: params.ipAddress ?? null,
      },
    })
    .catch(() => {});
}
