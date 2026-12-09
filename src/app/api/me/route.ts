import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS, getEffectiveTrackingSlots, isTrialActive } from "@/lib/plans";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) {
    return NextResponse.json({ user: null, csrf: null });
  }

  const [pageCount, subdomainCount, trackedPagesCount, unreadNotifications] = await Promise.all([
    prisma.landingPage.count({
      where: { workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
    }),
    prisma.subdomain.count({ where: { workspaceId: auth.workspace.id } }),
    prisma.landingPage.count({
      where: {
        workspaceId: auth.workspace.id,
        status: { not: "TRASHED" },
        trackingMode: "TELEGRAM",
      },
    }),
    prisma.notification.count({
      where: {
        reads: { none: { workspaceId: auth.workspace.id } },
      },
    }),
  ]);

  const plan = PLANS[auth.workspace.planTier];
  const trackingSlots = getEffectiveTrackingSlots(auth.workspace);

  return NextResponse.json({
    user: auth.user,
    csrf: auth.csrfToken,
    workspace: {
      id: auth.workspace.id,
      name: auth.workspace.name,
      planTier: auth.workspace.planTier,
      planName: plan.name,
      pageLimit: plan.pageLimit,
      pageCount,
      subdomainLimit: plan.subdomainLimit,
      subdomainCount,
      trackingSlots,
      trackingUsed: trackedPagesCount,
      templateLimit: plan.templateLimit,
      customDomain: plan.customDomain,
      csvExport: plan.csvExport,
      utmReports: plan.utmReports,
      trialUsed: auth.workspace.trialUsed,
      trialActive: isTrialActive(auth.workspace),
      trialEndsAt: auth.workspace.trialEndsAt,
      planExpiresAt: auth.workspace.planExpiresAt,
      agencyWalletUsd: auth.workspace.agencyWalletUsd,
      unreadNotifications,
    },
  });
}
