import { PlanTier } from "@prisma/client";

export interface PlanSpec {
  tier: PlanTier;
  name: string;
  monthlyInr: number;
  yearlyInr: number;
  yearlyMonthlyEquivalent: number;
  pageLimit: number; // -1 = unlimited (fair use)
  trackingSlots: number;
  subdomainLimit: number;
  templateLimit: number;
  analyticsDays: number; // -1 = full history
  csvExport: boolean;
  utmReports: boolean;
  customDomain: boolean;
  noWatermarkOnYearly: boolean;
  aiCreditInr: number;
  recommended?: boolean;
  description: string;
}

export const PLANS: Record<PlanTier, PlanSpec> = {
  FREE: {
    tier: "FREE",
    name: "Free",
    monthlyInr: 0,
    yearlyInr: 0,
    yearlyMonthlyEquivalent: 0,
    pageLimit: 3,
    trackingSlots: 0,
    subdomainLimit: 1,
    templateLimit: 5,
    analyticsDays: 7,
    csvExport: false,
    utmReports: false,
    customDomain: false,
    noWatermarkOnYearly: false,
    aiCreditInr: 0,
    description: "Free forever. Includes a 72-hour Smart Tracking trial on 1 page.",
  },
  STARTER: {
    tier: "STARTER",
    name: "Starter",
    monthlyInr: 1999,
    yearlyInr: 19190,
    yearlyMonthlyEquivalent: 1599,
    pageLimit: 7,
    trackingSlots: 2,
    subdomainLimit: 2,
    templateLimit: 20,
    analyticsDays: 30,
    csvExport: true,
    utmReports: false,
    customDomain: true,
    noWatermarkOnYearly: true,
    aiCreditInr: 250,
    description: "For creators & solo marketers launching verified Telegram funnels.",
  },
  GROWTH: {
    tier: "GROWTH",
    name: "Growth",
    monthlyInr: 4999,
    yearlyInr: 47990,
    yearlyMonthlyEquivalent: 3999,
    pageLimit: 20,
    trackingSlots: 8,
    subdomainLimit: 8,
    templateLimit: 50,
    analyticsDays: 90,
    csvExport: true,
    utmReports: true,
    customDomain: true,
    noWatermarkOnYearly: true,
    aiCreditInr: 700,
    recommended: true,
    description: "For growing communities & performance media buyers.",
  },
  PRO: {
    tier: "PRO",
    name: "Business Pro",
    monthlyInr: 14999,
    yearlyInr: 143990,
    yearlyMonthlyEquivalent: 11999,
    pageLimit: 1000,
    trackingSlots: 50,
    subdomainLimit: 50,
    templateLimit: 100,
    analyticsDays: 3650,
    csvExport: true,
    utmReports: true,
    customDomain: true,
    noWatermarkOnYearly: true,
    aiCreditInr: 2000,
    description: "Unlimited pages (fair use) & 50 Smart Tracking slots for agencies.",
  },
};

export function getEffectiveTrackingSlots(workspace: {
  planTier: PlanTier;
  trialEndsAt: Date | null;
}): number {
  const base = PLANS[workspace.planTier].trackingSlots;
  if (workspace.planTier === "FREE" && workspace.trialEndsAt && workspace.trialEndsAt > new Date()) {
    return 1;
  }
  return base;
}

export function isTrialActive(workspace: {
  planTier: PlanTier;
  trialEndsAt: Date | null;
}): boolean {
  return Boolean(
    workspace.planTier === "FREE" && workspace.trialEndsAt && workspace.trialEndsAt > new Date(),
  );
}

export const META_STANDARD_EVENTS = [
  "Subscribe",
  "Lead",
  "CompleteRegistration",
  "Contact",
  "SubmitApplication",
  "StartTrial",
  "Schedule",
  "ViewContent",
  "Search",
  "AddToCart",
  "AddToWishlist",
  "AddPaymentInfo",
  "InitiateCheckout",
  "Purchase",
  "Donate",
  "FindLocation",
  "CustomizeProduct",
] as const;
