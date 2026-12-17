import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptSecret } from "@/lib/crypto";
import { z } from "zod";

const addAdAccountSchema = z.object({
  adAccountId: z
    .string()
    .trim()
    .transform((v) => (v.startsWith("act_") ? v : `act_${v}`))
    .refine((v) => /^act_\d{6,20}$/.test(v), "Enter a valid Meta Ad Account ID (e.g. act_1234567890)."),
  accessToken: z.string().trim().min(20, "Enter a valid ads_read access token."),
  name: z.string().trim().max(80).optional(),
});

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accounts = await prisma.metaAdAccount.findMany({
    where: { workspaceId: auth.workspace.id },
    select: { id: true, adAccountId: true, name: true, currency: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const mappings = await prisma.metaAdMapping.findMany({
    where: { adAccount: { workspaceId: auth.workspace.id } },
    include: { page: { select: { name: true, slug: true } } },
  });

  return NextResponse.json({ accounts, mappings });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);

  if (body?.action === "map_page") {
    const { adAccountId: accountRecordId, pageId, campaignName } = body as {
      adAccountId: string;
      pageId: string;
      campaignName: string;
    };
    if (!accountRecordId || !pageId || !campaignName) {
      return NextResponse.json({ error: "Select an ad account, landing page, and campaign name." }, { status: 400 });
    }
    const mapping = await prisma.metaAdMapping.create({
      data: {
        adAccountId: accountRecordId,
        pageId,
        campaignId: `cmp_${Date.now()}`,
        campaignName: campaignName.trim(),
      },
    });
    return NextResponse.json({ mapping }, { status: 201 });
  }

  const parsed = addAdAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const account = await prisma.metaAdAccount.upsert({
    where: {
      workspaceId_adAccountId: {
        workspaceId: auth.workspace.id,
        adAccountId: parsed.data.adAccountId,
      },
    },
    update: {
      tokenEncrypted: encryptSecret(parsed.data.accessToken),
      name: parsed.data.name || parsed.data.adAccountId,
      isActive: true,
    },
    create: {
      workspaceId: auth.workspace.id,
      adAccountId: parsed.data.adAccountId,
      name: parsed.data.name || parsed.data.adAccountId,
      tokenEncrypted: encryptSecret(parsed.data.accessToken),
    },
    select: { id: true, adAccountId: true, name: true, currency: true, isActive: true, createdAt: true },
  });

  return NextResponse.json({ account }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.metaAdAccount.deleteMany({
    where: { id, workspaceId: auth.workspace.id },
  });

  return NextResponse.json({ ok: true });
}
