import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import { PlanTier } from "@prisma/client";
import Razorpay from "razorpay";
import { z } from "zod";

const orderReqSchema = z.object({
  planTier: z.enum(["STARTER", "GROWTH", "PRO"]),
  billingPeriod: z.enum(["MONTHLY", "YEARLY"]),
  promoCode: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = orderReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan selection" }, { status: 400 });
  }

  const plan = PLANS[parsed.data.planTier as PlanTier];
  let amountInr = parsed.data.billingPeriod === "YEARLY" ? plan.yearlyInr : plan.monthlyInr;
  let appliedPromo: string | null = null;

  if (parsed.data.promoCode) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: parsed.data.promoCode.toUpperCase() },
    });
    if (promo && promo.active && promo.usedCount < promo.maxUses && (!promo.expiresAt || promo.expiresAt > new Date())) {
      amountInr = Math.max(1, Math.round(amountInr * (1 - promo.discountPercent / 100)));
      appliedPromo = promo.code;
    } else {
      return NextResponse.json({ error: "Invalid or expired promo code." }, { status: 400 });
    }
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  let razorpayOrderId = `order_sim_${Date.now()}`;

  if (keyId && keySecret && !keyId.startsWith("rzp_test_demo")) {
    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await rzp.orders.create({
      amount: amountInr * 100,
      currency: "INR",
      receipt: `pp_${auth.workspace.id.slice(-8)}_${Date.now()}`,
      notes: {
        workspaceId: auth.workspace.id,
        planTier: parsed.data.planTier,
        billingPeriod: parsed.data.billingPeriod,
      },
    });
    razorpayOrderId = order.id;
  }

  const payment = await prisma.payment.create({
    data: {
      workspaceId: auth.workspace.id,
      provider: "RAZORPAY",
      planTier: parsed.data.planTier,
      billingPeriod: parsed.data.billingPeriod,
      amountInr,
      razorpayOrderId,
      promoCode: appliedPromo,
      status: "PENDING",
    },
  });

  return NextResponse.json({
    paymentId: payment.id,
    orderId: razorpayOrderId,
    amountInr,
    amountPaise: amountInr * 100,
    currency: "INR",
    keyId: keyId || "",
  });
}
