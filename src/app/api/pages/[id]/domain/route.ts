import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import crypto from "node:crypto";
import { z } from "zod";

const hostSchema = z.object({
  host: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/, "Enter a valid domain or subdomain (e.g. offer.yourbrand.com)."),
});

function formatDomainResponse(domain: {
  id: string;
  host: string;
  status: string;
  verificationCode: string;
  cnameTarget: string;
  sslProvisioned: boolean;
  lastError: string | null;
}) {
  return {
    ...domain,
    url: `https://${domain.host}`,
    records: [
      {
        type: "CNAME",
        purpose: "Routes traffic to PulsePage edge",
        name: domain.host,
        value: domain.cnameTarget,
      },
      {
        type: "TXT",
        purpose: "Verifies domain ownership",
        name: `_pulsepage.${domain.host}`,
        value: domain.verificationCode,
      },
    ],
  };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id },
    include: { customDomain: true },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  return NextResponse.json({
    domain: page.customDomain ? formatDomainResponse(page.customDomain) : null,
    published: page.status === "PUBLISHED",
    locked: !PLANS[auth.workspace.planTier].customDomain,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  if (!PLANS[auth.workspace.planTier].customDomain) {
    return NextResponse.json({ error: "Custom domains require a paid plan." }, { status: 403 });
  }

  const { id } = await params;
  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = hostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid domain" }, { status: 400 });
  }

  const existingHost = await prisma.customDomain.findUnique({ where: { host: parsed.data.host } });
  if (existingHost && existingHost.pageId !== page.id) {
    return NextResponse.json({ error: "This domain is already connected to another page." }, { status: 409 });
  }

  const cnameTarget = `edge.${process.env.APP_DOMAIN || "pulsepage.io"}`;
  const verificationCode = `pulsepage-verify=${crypto.randomBytes(12).toString("hex")}`;

  const domain = await prisma.customDomain.upsert({
    where: { pageId: page.id },
    update: {
      host: parsed.data.host,
      status: "PENDING_DNS",
      verificationCode,
      cnameTarget,
      sslProvisioned: false,
      lastError: null,
    },
    create: {
      pageId: page.id,
      host: parsed.data.host,
      status: "PENDING_DNS",
      verificationCode,
      cnameTarget,
    },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "CUSTOM_DOMAIN_ADDED",
    entityType: "CustomDomain",
    entityId: domain.id,
    metadata: { host: domain.host },
  });

  return NextResponse.json({ domain: formatDomainResponse(domain) }, { status: 201 });
}

export async function DELETE(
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
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  await prisma.customDomain.deleteMany({ where: { pageId: page.id } });
  return NextResponse.json({ ok: true });
}
