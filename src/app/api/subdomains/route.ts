import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import { subdomainSchema } from "@/lib/validation";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subdomains = await prisma.subdomain.findMany({
    where: { workspaceId: auth.workspace.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { pages: true } } },
  });

  return NextResponse.json({
    subdomains,
    limit: PLANS[auth.workspace.planTier].subdomainLimit,
  });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = subdomainSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid subdomain" }, { status: 400 });
  }

  const limit = PLANS[auth.workspace.planTier].subdomainLimit;
  const count = await prisma.subdomain.count({ where: { workspaceId: auth.workspace.id } });
  if (count >= limit) {
    return NextResponse.json(
      {
        error: `Your ${PLANS[auth.workspace.planTier].name} plan includes ${limit} subdomain(s). Upgrade to add more.`,
        code: "SUBDOMAIN_LIMIT",
      },
      { status: 403 },
    );
  }

  const taken = await prisma.subdomain.findUnique({ where: { name: parsed.data.name } });
  if (taken) {
    return NextResponse.json({ error: "This subdomain is already taken." }, { status: 409 });
  }

  const sub = await prisma.subdomain.create({
    data: {
      workspaceId: auth.workspace.id,
      name: parsed.data.name,
    },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "SUBDOMAIN_CREATED",
    entityType: "Subdomain",
    entityId: sub.id,
    metadata: { name: sub.name },
  });

  return NextResponse.json({ subdomain: sub }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Subdomain ID required" }, { status: 400 });

  const sub = await prisma.subdomain.findFirst({
    where: { id, workspaceId: auth.workspace.id },
    include: { _count: { select: { pages: true } } },
  });
  if (!sub) return NextResponse.json({ error: "Subdomain not found" }, { status: 404 });
  if (sub._count.pages > 0) {
    return NextResponse.json(
      { error: "Remove or reassign pages using this subdomain before deleting it." },
      { status: 400 },
    );
  }

  await prisma.subdomain.delete({ where: { id: sub.id } });
  return NextResponse.json({ ok: true });
}
