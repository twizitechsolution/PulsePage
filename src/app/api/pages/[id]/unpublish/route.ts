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
    where: { id, workspaceId: auth.workspace.id, status: "PUBLISHED" },
  });
  if (!page) return NextResponse.json({ error: "Published page not found" }, { status: 404 });

  const updated = await prisma.landingPage.update({
    where: { id: page.id },
    data: { status: "DRAFT" },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PAGE_UNPUBLISHED",
    entityType: "LandingPage",
    entityId: page.id,
  });

  return NextResponse.json({ page: updated });
}
