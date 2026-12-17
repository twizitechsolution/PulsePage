import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import crypto from "node:crypto";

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

  const plan = PLANS[auth.workspace.planTier];
  const count = await prisma.landingPage.count({
    where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (count >= plan.pageLimit) {
    return NextResponse.json(
      { error: `Your ${plan.name} plan allows up to ${plan.pageLimit} pages.`, code: "PAGE_LIMIT" },
      { status: 403 },
    );
  }

  const src = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (!src) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const slug = crypto.randomBytes(4).toString("hex");
  const copy = await prisma.landingPage.create({
    data: {
      workspaceId: auth.workspace.id,
      subdomainId: src.subdomainId,
      templateId: src.templateId,
      name: `${src.name} (Copy)`.slice(0, 100),
      slug,
      status: "DRAFT",
      trackingMode: "NONE",
      blocksJson: src.blocksJson as object,
      pageSettings: src.pageSettings as object,
      html: src.html,
      css: src.css,
    },
    include: { subdomain: { select: { id: true, name: true } } },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PAGE_DUPLICATED",
    entityType: "LandingPage",
    entityId: copy.id,
  });

  return NextResponse.json({ page: copy }, { status: 201 });
}
