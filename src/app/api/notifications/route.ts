import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reads: {
        where: { workspaceId: auth.workspace.id },
        select: { readAt: true },
      },
    },
  });

  return NextResponse.json({
    notifications: notifications.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      tag: n.tag,
      actionUrl: n.actionUrl,
      createdAt: n.createdAt,
      read: n.reads.length > 0,
    })),
  });
}
