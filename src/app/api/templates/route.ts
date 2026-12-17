import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import { buildAllTemplates } from "@/lib/templates-catalog";

let syncedCatalog = false;

async function ensureTemplatesSynced() {
  if (syncedCatalog) return;
  const catalog = buildAllTemplates();
  const count = await prisma.template.count();
  const gamingToSync = catalog.filter((t) => t.category === "Gaming");
  const targets = count < catalog.length ? catalog : gamingToSync;
  for (const t of targets) {
    await prisma.template.upsert({
      where: { slug: t.slug },
      update: {
        name: t.name,
        category: t.category,
        topic: t.topic,
        layout: t.layout,
        minPlan: t.minPlan,
        orderIndex: t.orderIndex,
        previewIcon: t.previewIcon,
        paletteJson: t.palette as object,
        blocksJson: t.blocks as object[],
        html: t.html,
        css: t.css,
      },
      create: {
        slug: t.slug,
        name: t.name,
        category: t.category,
        topic: t.topic,
        layout: t.layout,
        minPlan: t.minPlan,
        orderIndex: t.orderIndex,
        previewIcon: t.previewIcon,
        paletteJson: t.palette as object,
        blocksJson: t.blocks as object[],
        html: t.html,
        css: t.css,
      },
    });
  }
  syncedCatalog = true;
}

export async function GET() {
  await ensureTemplatesSynced();
  const auth = await getAuthContext();
  const limit = auth ? PLANS[auth.workspace.planTier].templateLimit : 110;

  const templates = await prisma.template.findMany({
    orderBy: { orderIndex: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      topic: true,
      layout: true,
      minPlan: true,
      orderIndex: true,
      previewIcon: true,
      paletteJson: true,
      html: true,
      css: true,
    },
  });

  return NextResponse.json({
    unlockedCount: limit,
    templates: templates.map((t) => ({
      ...t,
      locked: auth ? t.minPlan !== "FREE" && t.orderIndex > limit : false,
    })),
  });
}
