import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function GET(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = req.nextUrl;
  const pageId = url.searchParams.get("page") || "";
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");

  const plan = PLANS[auth.workspace.planTier];
  const now = new Date();
  const maxHistoryMs = plan.analyticsDays * 86_400_000;
  const defaultFrom = new Date(now.getTime() - 7 * 86_400_000);

  let from = fromParam ? new Date(fromParam) : defaultFrom;
  if (Number.isNaN(from.getTime())) from = defaultFrom;
  const earliestAllowed = new Date(now.getTime() - maxHistoryMs);
  if (from < earliestAllowed) from = earliestAllowed;

  let to = toParam ? new Date(toParam) : now;
  if (Number.isNaN(to.getTime())) to = now;

  const pages = await prisma.landingPage.findMany({
    where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
    select: { id: true, name: true, slug: true, status: true },
    orderBy: { updatedAt: "desc" },
  });

  const pageIds = pageId
    ? pages.filter((p) => p.id === pageId).map((p) => p.id)
    : pages.map((p) => p.id);

  if (pageIds.length === 0) {
    return NextResponse.json({
      summary: {
        visitors: 0,
        joinClicks: 0,
        joinRequests: 0,
        confirmedJoins: 0,
        metaAccepted: 0,
        metaPending: 0,
        metaFailed: 0,
        metaSkipped: 0,
      },
      trend: [],
      devices: { desktop: 0, mobile: 0, tablet: 0 },
      sources: [],
      events: [],
      pages,
      plan: {
        tier: auth.workspace.planTier,
        csvExport: plan.csvExport,
        utmReports: plan.utmReports,
        analyticsDays: plan.analyticsDays,
      },
    });
  }

  const events = await prisma.trackingEvent.findMany({
    where: {
      pageId: { in: pageIds },
      createdAt: { gte: from, lte: to },
    },
    include: {
      page: { select: { name: true } },
      conversionEvent: true,
    },
    orderBy: { createdAt: "desc" },
    take: 2000,
  });

  const uniqueVisitors = new Set<string>();
  let joinClicks = 0;
  let joinRequests = 0;
  let confirmedJoins = 0;
  let metaAccepted = 0;
  let metaPending = 0;
  let metaFailed = 0;
  let metaSkipped = 0;

  const devices = { desktop: 0, mobile: 0, tablet: 0 };
  const sourceMap = new Map<string, { source: string; visits: number; requests: number }>();
  const dayMap = new Map<string, { date: string; visits: number; requests: number; joins: number }>();

  for (const ev of events) {
    const dayKey = ev.createdAt.toISOString().slice(0, 10);
    if (!dayMap.has(dayKey)) {
      dayMap.set(dayKey, { date: dayKey, visits: 0, requests: 0, joins: 0 });
    }
    const day = dayMap.get(dayKey)!;

    if (ev.eventType === "PAGE_VIEW") {
      uniqueVisitors.add(ev.visitorId);
      day.visits += 1;
      if (ev.deviceType === "mobile") devices.mobile += 1;
      else if (ev.deviceType === "tablet") devices.tablet += 1;
      else devices.desktop += 1;

      const src = ev.utmSource || "Direct";
      const s = sourceMap.get(src) || { source: src, visits: 0, requests: 0 };
      s.visits += 1;
      sourceMap.set(src, s);
    } else if (ev.eventType === "JOIN_CLICK") {
      joinClicks += 1;
    } else if (ev.eventType === "JOIN_REQUEST") {
      joinRequests += 1;
      day.requests += 1;
      const src = ev.utmSource || "Direct";
      const s = sourceMap.get(src) || { source: src, visits: 0, requests: 0 };
      s.requests += 1;
      sourceMap.set(src, s);

      if (ev.conversionEvent) {
        if (ev.conversionEvent.status === "ACCEPTED") metaAccepted += 1;
        else if (ev.conversionEvent.status === "PENDING") metaPending += 1;
        else if (ev.conversionEvent.status === "FAILED") metaFailed += 1;
        else if (ev.conversionEvent.status === "SKIPPED") metaSkipped += 1;
      }
    } else if (ev.eventType === "CONFIRMED_JOIN") {
      confirmedJoins += 1;
      day.joins += 1;
    }
  }

  const trend = [...dayMap.values()].sort((a, b) => a.date.localeCompare(b.date));
  const deliveryTrail = events
    .filter((e) => e.eventType === "JOIN_REQUEST" || e.eventType === "JOIN_CLICK")
    .slice(0, 50)
    .map((e) => ({
      id: e.id,
      pageName: e.page.name,
      eventType: e.eventType,
      telegramUser: e.telegramUsername ? `@${e.telegramUsername}` : e.telegramUserId || "-",
      utmSource: e.utmSource || "Direct",
      capiEvent: e.conversionEvent?.eventName || null,
      capiStatus: e.conversionEvent?.status || null,
      capiError: e.conversionEvent?.errorMessage || null,
      createdAt: e.createdAt,
    }));

  return NextResponse.json({
    summary: {
      visitors: uniqueVisitors.size,
      joinClicks,
      joinRequests,
      confirmedJoins,
      metaAccepted,
      metaPending,
      metaFailed,
      metaSkipped,
    },
    trend,
    devices,
    sources: plan.utmReports ? [...sourceMap.values()] : [],
    events: deliveryTrail,
    pages,
    plan: {
      tier: auth.workspace.planTier,
      csvExport: plan.csvExport,
      utmReports: plan.utmReports,
      analyticsDays: plan.analyticsDays,
    },
  });
}
