import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (auth) {
    if (!verifyCsrf(req, auth.csrfToken)) {
      return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
    }
    await prisma.session.delete({ where: { id: auth.sessionId } }).catch(() => {});
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
