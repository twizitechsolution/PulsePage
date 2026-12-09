import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const trashed = await prisma.landingPage.findMany({
    where: { workspaceId: auth.workspace.id, status: "TRASHED" },
    include: { subdomain: { select: { name: true } } },
    orderBy: { trashedAt: "desc" },
  });

  return NextResponse.json({ pages: trashed });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const id = body?.id;
  if (!id) return NextResponse.json({ error: "Page ID required" }, { status: 400 });

  const plan = PLANS[auth.workspace.planTier];
  const liveCount = await prisma.landingPage.count({
    where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (liveCount >= plan.pageLimit) {
    return NextResponse.json(
      { error: `Your ${plan.name} plan allows ${plan.pageLimit} pages. Delete or upgrade before restoring.` },
      { status: 403 },
    );
  }

  const restored = await prisma.landingPage.updateMany({
    where: { id, workspaceId: auth.workspace.id, status: "TRASHED" },
    data: { status: "DRAFT", trashedAt: null },
  });
  if (!restored.count) return NextResponse.json({ error: "Trashed page not found" }, { status: 404 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const id = body?.id;
  if (!id) return NextResponse.json({ error: "Page ID required" }, { status: 400 });

  await prisma.landingPage.deleteMany({
    where: { id, workspaceId: auth.workspace.id, status: "TRASHED" },
  });

  return NextResponse.json({ ok: true });
}
