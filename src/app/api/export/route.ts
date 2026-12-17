import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function GET(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan = PLANS[auth.workspace.planTier];
  if (!plan.csvExport) {
    return NextResponse.json({ error: "CSV export requires Starter plan or higher." }, { status: 403 });
  }

  const pageId = req.nextUrl.searchParams.get("page") || "";
  const fromParam = req.nextUrl.searchParams.get("from");
  const toParam = req.nextUrl.searchParams.get("to");

  const pages = await prisma.landingPage.findMany({
    where: { workspaceId: auth.workspace.id },
    select: { id: true },
  });
  const allowedIds = pages.map((p) => p.id);
  const filterIds = pageId && allowedIds.includes(pageId) ? [pageId] : allowedIds;

  const createdAtFilter: { gte?: Date; lte?: Date } = {};
  if (fromParam) {
    const f = new Date(fromParam);
    if (!Number.isNaN(f.getTime())) createdAtFilter.gte = f;
  }
  if (toParam) {
    const t = new Date(toParam);
    if (!Number.isNaN(t.getTime())) createdAtFilter.lte = t;
  }

  const events = await prisma.trackingEvent.findMany({
    where: {
      pageId: { in: filterIds },
      ...(Object.keys(createdAtFilter).length > 0 ? { createdAt: createdAtFilter } : {}),
    },
    include: { page: { select: { name: true } }, conversionEvent: true },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const rows = [
    ["Timestamp", "Page", "Event Type", "Visitor ID", "Telegram User", "UTM Source", "Meta Event", "Meta Status"].join(","),
    ...events.map((e) =>
      [
        e.createdAt.toISOString(),
        `"${e.page.name.replace(/"/g, '""')}"`,
        e.eventType,
        e.visitorId,
        e.telegramUsername || e.telegramUserId || "",
        e.utmSource || "",
        e.conversionEvent?.eventName || "",
        e.conversionEvent?.status || "",
      ].join(","),
    ),
  ];

  return new NextResponse(rows.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pulsepage-events.csv"',
    },
  });
}
