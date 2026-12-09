import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
  const body = await req.json().catch(() => null);
  const versionId = body?.versionId;

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const version = await prisma.pageVersion.findFirst({
    where: { id: versionId, pageId: page.id },
  });
  if (!version) return NextResponse.json({ error: "Version not found" }, { status: 404 });

  const updated = await prisma.landingPage.update({
    where: { id: page.id },
    data: {
      blocksJson: version.blocksJson as object,
      pageSettings: version.pageSettings as object,
      html: version.html,
      css: version.css,
    },
  });

  return NextResponse.json({ page: updated });
}
