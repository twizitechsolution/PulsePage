import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const plan = PLANS[auth.workspace.planTier];
  if (!plan.csvExport) {
    return NextResponse.json({ error: "CSV export requires Starter plan or higher." }, { status: 403 });
  }

  const pages = await prisma.landingPage.findMany({
    where: { workspaceId: auth.workspace.id },
    select: { id: true },
  });
  const pageIds = pages.map((p) => p.id);

  const events = await prisma.trackingEvent.findMany({
    where: { pageId: { in: pageIds } },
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
