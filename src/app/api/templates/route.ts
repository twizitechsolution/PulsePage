import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function GET() {
  const auth = await getAuthContext();
  const limit = auth ? PLANS[auth.workspace.planTier].templateLimit : 100;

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
    },
  });

  return NextResponse.json({
    unlockedCount: limit,
    templates: templates.map((t) => ({
      ...t,
      locked: auth ? t.orderIndex > limit : false,
    })),
  });
}
