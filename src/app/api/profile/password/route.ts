import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, hashPassword, logAudit, verifyCsrf, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(10, "Use at least 10 characters for your new password."),
});

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: auth.user.id } });
  if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: newHash } }),
    prisma.session.deleteMany({
      where: { userId: user.id, id: { not: auth.sessionId } },
    }),
  ]);

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PASSWORD_CHANGED",
    entityType: "User",
    entityId: auth.user.id,
  });

  return NextResponse.json({ ok: true, message: "Password updated and other sessions signed out." });
}
