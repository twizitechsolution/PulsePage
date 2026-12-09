import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing Razorpay verification fields" }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId: razorpay_order_id } });
  if (!payment || payment.workspaceId !== auth.workspace.id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET || "rzp_test_secret";
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSig !== razorpay_signature) {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } });
    return NextResponse.json({ error: "Invalid Razorpay payment signature." }, { status: 400 });
  }

  const days = payment.billingPeriod === "YEARLY" ? 365 : 30;
  const endsAt = new Date(Date.now() + days * 86_400_000);

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: "VERIFIED", razorpayPayId: razorpay_payment_id, verifiedAt: new Date() },
    }),
    prisma.subscription.create({
      data: {
        workspaceId: auth.workspace.id,
        planTier: payment.planTier,
        billingPeriod: payment.billingPeriod,
        status: "ACTIVE",
        endsAt,
      },
    }),
    prisma.workspace.update({
      where: { id: auth.workspace.id },
      data: { planTier: payment.planTier, planExpiresAt: endsAt },
    }),
  ]);

  if (payment.promoCode) {
    await prisma.promoCode.updateMany({
      where: { code: payment.promoCode },
      data: { usedCount: { increment: 1 } },
    });
  }

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PLAN_ACTIVATED",
    entityType: "Payment",
    entityId: payment.id,
    metadata: { planTier: payment.planTier, amountInr: payment.amountInr },
  });

  return NextResponse.json({ ok: true, planTier: payment.planTier, endsAt });
}
