import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const versions = await prisma.pageVersion.findMany({
    where: { pageId: page.id },
    orderBy: { versionNum: "desc" },
    select: { id: true, versionNum: true, createdAt: true },
  });

  return NextResponse.json({ versions });
}
