import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addressSchema = z.object({
  subdomainId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(60)
    .regex(/^[a-z0-9-]*$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
});

export async function PATCH(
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
  });
  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid address" }, { status: 400 });
  }

  const sub = await prisma.subdomain.findFirst({
    where: { id: parsed.data.subdomainId, workspaceId: auth.workspace.id },
  });
  if (!sub) return NextResponse.json({ error: "Subdomain not found" }, { status: 404 });

  const conflict = await prisma.landingPage.findFirst({
    where: {
      subdomainId: sub.id,
      slug: parsed.data.slug,
      id: { not: page.id },
    },
  });
  if (conflict) {
    return NextResponse.json({ error: "Another page already uses this subdomain and path." }, { status: 409 });
  }

  const updated = await prisma.landingPage.update({
    where: { id: page.id },
    data: { subdomainId: sub.id, slug: parsed.data.slug },
    include: { subdomain: true },
  });

  const appUrl = process.env.APP_URL || "http://localhost:3000";
  return NextResponse.json({
    subdomain: updated.subdomain.name,
    slug: updated.slug,
    url: `${appUrl}/p/${updated.subdomain.name}${updated.slug ? `/${updated.slug}` : ""}`,
  });
}
