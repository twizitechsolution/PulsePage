import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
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

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
    include: { subdomain: true },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const lastVersion = await prisma.pageVersion.findFirst({
    where: { pageId: page.id },
    orderBy: { versionNum: "desc" },
  });
  const nextVersion = (lastVersion?.versionNum ?? 0) + 1;

  const [updated] = await prisma.$transaction([
    prisma.landingPage.update({
      where: { id: page.id },
      data: {
        status: "PUBLISHED",
        publishedHtml: page.html,
        publishedCss: page.css,
        publishedAt: new Date(),
      },
    }),
    prisma.pageVersion.create({
      data: {
        pageId: page.id,
        versionNum: nextVersion,
        blocksJson: page.blocksJson as object,
        pageSettings: page.pageSettings as object,
        html: page.html,
        css: page.css,
      },
    }),
  ]);

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PAGE_PUBLISHED",
    entityType: "LandingPage",
    entityId: page.id,
    metadata: { versionNum: nextVersion },
  });

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const url = `${appUrl}/p/${page.subdomain.name}${page.slug ? `/${page.slug}` : ""}`;

  return NextResponse.json({ page: updated, url, versionNum: nextVersion });
}
