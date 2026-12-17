import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const code = String(body?.code || "").trim().toUpperCase();
  const planTier = (body?.planTier || "GROWTH") as "STARTER" | "GROWTH" | "PRO";
  const billingPeriod = body?.billingPeriod === "YEARLY" ? "YEARLY" : "MONTHLY";

  if (!code) {
    return NextResponse.json({ error: "Enter a promo code." }, { status: 400 });
  }

  const promo = await prisma.promoCode.findUnique({ where: { code } });
  if (!promo || !promo.active || promo.usedCount >= promo.maxUses || (promo.expiresAt && promo.expiresAt <= new Date())) {
    return NextResponse.json({ error: "Invalid or expired promo code." }, { status: 400 });
  }

  const plan = PLANS[planTier];
  const basePrice = billingPeriod === "YEARLY" ? plan.yearlyInr : plan.monthlyInr;
  const discountedPrice = Math.max(1, Math.round(basePrice * (1 - promo.discountPercent / 100)));

  return NextResponse.json({
    valid: true,
    code: promo.code,
    discountPercent: promo.discountPercent,
    basePrice,
    discountedPrice,
  });
}
