import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import { createPageSchema, subdomainSchema } from "@/lib/validation";
import { DEFAULT_PAGE_SETTINGS, buildAllTemplates, renderBlocksToHtml } from "@/lib/templates-catalog";
import crypto from "node:crypto";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pages = await prisma.landingPage.findMany({
    where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
    include: {
      subdomain: { select: { id: true, name: true } },
      customDomain: { select: { host: true, status: true } },
      connection: { select: { id: true, label: true, conversionEvent: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ pages });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createPageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const plan = PLANS[auth.workspace.planTier];
  const existingCount = await prisma.landingPage.count({
    where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (existingCount >= plan.pageLimit) {
    return NextResponse.json(
      { error: `Your ${plan.name} plan allows up to ${plan.pageLimit} pages. Upgrade to create more.`, code: "PAGE_LIMIT" },
      { status: 403 },
    );
  }

  let subdomainId = parsed.data.subdomainId;
  if (subdomainId) {
    const sub = await prisma.subdomain.findFirst({
      where: { id: subdomainId, workspaceId: auth.workspace.id },
    });
    if (!sub) return NextResponse.json({ error: "Subdomain not found." }, { status: 404 });
  } else if (parsed.data.subdomainName) {
    const subCheck = subdomainSchema.safeParse({ name: parsed.data.subdomainName });
    if (!subCheck.success) {
      return NextResponse.json({ error: subCheck.error.issues[0]?.message || "Invalid subdomain" }, { status: 400 });
    }
    const existingSub = await prisma.subdomain.findUnique({ where: { name: subCheck.data.name } });
    if (existingSub) {
      if (existingSub.workspaceId !== auth.workspace.id) {
        return NextResponse.json({ error: "Subdomain is already taken." }, { status: 409 });
      }
      subdomainId = existingSub.id;
    } else {
      const subCount = await prisma.subdomain.count({ where: { workspaceId: auth.workspace.id } });
      if (subCount >= plan.subdomainLimit) {
        return NextResponse.json(
          { error: `Your ${plan.name} plan includes ${plan.subdomainLimit} subdomain(s).`, code: "SUBDOMAIN_LIMIT" },
          { status: 403 },
        );
      }
      const createdSub = await prisma.subdomain.create({
        data: { workspaceId: auth.workspace.id, name: subCheck.data.name },
      });
      subdomainId = createdSub.id;
    }
  } else {
    const firstSub = await prisma.subdomain.findFirst({ where: { workspaceId: auth.workspace.id } });
    if (!firstSub) {
      return NextResponse.json({ error: "Please choose or create a subdomain first." }, { status: 400 });
    }
    subdomainId = firstSub.id;
  }

  let blocks: unknown = [
    { id: "blk-1", kind: "eyebrow", props: { text: "COMMUNITY" } },
    { id: "blk-2", kind: "heading", props: { text: parsed.data.name, align: "center" } },
    { id: "blk-3", kind: "text", props: { text: "Tell visitors why they should join your Telegram channel.", align: "center" } },
    { id: "blk-4", kind: "join-button", props: { label: "Join Telegram Channel", sublabel: "Verified Join Request", href: "", trackedTelegram: true, iconAfter: "ArrowRight", bgColor: "#ea580c", textColor: "#ffffff" } },
  ];
  let pageSettings: unknown = DEFAULT_PAGE_SETTINGS;
  let html = "";
  let css = "";

  if (parsed.data.templateId) {
    const tpl = await prisma.template.findUnique({ where: { id: parsed.data.templateId } });
    if (tpl) {
      if (tpl.minPlan !== "FREE" && tpl.orderIndex > plan.templateLimit) {
        return NextResponse.json(
          { error: `This template requires a higher plan. Your ${plan.name} plan unlocks ${plan.templateLimit} templates.`, code: "TEMPLATE_LOCKED" },
          { status: 403 },
        );
      }
      const catalogItem = buildAllTemplates().find((c) => c.slug === tpl.slug);
      blocks = tpl.blocksJson;
      if (catalogItem) {
        pageSettings = catalogItem.pageSettings;
      }
      html = tpl.html;
      css = tpl.css;
    }
  }

  if (!html) {
    const rendered = renderBlocksToHtml(blocks as never[], pageSettings as never);
    html = rendered.html;
    css = rendered.css;
  }

  const slug = crypto.randomBytes(4).toString("hex");
  const page = await prisma.landingPage.create({
    data: {
      workspaceId: auth.workspace.id,
      subdomainId,
      templateId: parsed.data.templateId || null,
      name: parsed.data.name,
      slug,
      status: "DRAFT",
      blocksJson: blocks as object,
      pageSettings: pageSettings as object,
      html,
      css,
    },
    include: {
      subdomain: { select: { id: true, name: true } },
    },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PAGE_CREATED",
    entityType: "LandingPage",
    entityId: page.id,
    metadata: { name: page.name, slug: page.slug },
  });

  return NextResponse.json({ page }, { status: 201 });
}
