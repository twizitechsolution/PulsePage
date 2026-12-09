import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS, getEffectiveTrackingSlots, isTrialActive } from "@/lib/plans";
import { getPlatformSettings } from "@/lib/settings";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [payments, subscriptions, settings] = await Promise.all([
    prisma.payment.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.subscription.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    getPlatformSettings(),
  ]);

  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const razorpayReady = Boolean(keyId && process.env.RAZORPAY_KEY_SECRET && !keyId.startsWith("rzp_test_demo"));

  return NextResponse.json({
    currentPlan: auth.workspace.planTier,
    planDetails: PLANS[auth.workspace.planTier],
    trackingSlots: getEffectiveTrackingSlots(auth.workspace),
    trialActive: isTrialActive(auth.workspace),
    trialEndsAt: auth.workspace.trialEndsAt,
    planExpiresAt: auth.workspace.planExpiresAt,
    plans: Object.values(PLANS),
    payments,
    subscriptions,
    razorpayKeyId: razorpayReady ? keyId : "",
    razorpayReady,
    upiId: settings.upiId,
    upiName: settings.upiName,
  });
}
