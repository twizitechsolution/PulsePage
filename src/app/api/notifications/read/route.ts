import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const notificationId = body?.notificationId;

  if (notificationId) {
    await prisma.userNotificationRead.upsert({
      where: {
        notificationId_workspaceId: {
          notificationId,
          workspaceId: auth.workspace.id,
        },
      },
      update: {},
      create: {
        notificationId,
        workspaceId: auth.workspace.id,
      },
    });
  } else {
    const all = await prisma.notification.findMany({ select: { id: true } });
    for (const n of all) {
      await prisma.userNotificationRead.upsert({
        where: {
          notificationId_workspaceId: {
            notificationId: n.id,
            workspaceId: auth.workspace.id,
          },
        },
        update: {},
        create: {
          notificationId: n.id,
          workspaceId: auth.workspace.id,
        },
      });
    }
  }

  return NextResponse.json({ ok: true });
}
