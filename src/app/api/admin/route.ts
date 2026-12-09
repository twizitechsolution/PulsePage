import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlatformSettings, updatePlatformSettings } from "@/lib/settings";
import { PlanTier } from "@prisma/client";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth || !auth.user.isAdmin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [users, pendingPayments, agencyOrders, agencyTopups, supportRequests, notifications, promoCodes, auditLogs, platformSettings] =
    await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          isAdmin: true,
          createdAt: true,
          memberships: {
            include: {
              workspace: {
                select: {
                  id: true,
                  planTier: true,
                  _count: { select: { pages: true, connections: true } },
                },
              },
            },
          },
        },
      }),
      prisma.payment.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { workspace: { select: { name: true } } },
      }),
      prisma.agencyAccountOrder.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { workspace: { select: { name: true } } },
      }),
      prisma.agencyWalletTopup.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { workspace: { select: { name: true } } },
      }),
      prisma.supportRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.notification.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.promoCode.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { user: { select: { email: true } } },
      }),
      getPlatformSettings(),
    ]);

  return NextResponse.json({
    users,
    payments: pendingPayments,
    agencyOrders,
    agencyTopups,
    supportRequests,
    notifications,
    promoCodes,
    auditLogs,
    platformSettings,
  });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth || !auth.user.isAdmin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const action = body?.action;

  if (action === "approve_payment") {
    const payment = await prisma.payment.findUnique({ where: { id: body.paymentId } });
    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    const days = payment.billingPeriod === "YEARLY" ? 365 : 30;
    const endsAt = new Date(Date.now() + days * 86_400_000);
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "VERIFIED", verifiedAt: new Date() },
      }),
      prisma.workspace.update({
        where: { id: payment.workspaceId },
        data: { planTier: payment.planTier, planExpiresAt: endsAt },
      }),
      prisma.subscription.create({
        data: {
          workspaceId: payment.workspaceId,
          planTier: payment.planTier,
          billingPeriod: payment.billingPeriod,
          endsAt,
        },
      }),
    ]);
    await logAudit({
      workspaceId: payment.workspaceId,
      userId: auth.user.id,
      action: "ADMIN_PAYMENT_APPROVED",
      entityType: "Payment",
      entityId: payment.id,
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "grant_plan") {
    const { workspaceId, planTier } = body as { workspaceId: string; planTier: PlanTier };
    await prisma.workspace.update({
      where: { id: workspaceId },
      data: { planTier, planExpiresAt: new Date(Date.now() + 30 * 86_400_000) },
    });
    await logAudit({
      workspaceId,
      userId: auth.user.id,
      action: "ADMIN_PLAN_GRANTED",
      metadata: { planTier },
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "broadcast_notification") {
    const n = await prisma.notification.create({
      data: {
        title: String(body.title || "Update"),
        body: String(body.body || ""),
        tag: String(body.tag || "Update"),
        actionUrl: body.actionUrl ? String(body.actionUrl) : null,
      },
    });
    return NextResponse.json({ notification: n }, { status: 201 });
  }

  if (action === "create_promo") {
    const promo = await prisma.promoCode.create({
      data: {
        code: String(body.code || "").trim().toUpperCase(),
        discountPercent: Number(body.discountPercent || 10),
        maxUses: Number(body.maxUses || 100),
      },
    });
    return NextResponse.json({ promo }, { status: 201 });
  }

  if (action === "resolve_support") {
    await prisma.supportRequest.update({
      where: { id: body.ticketId },
      data: { status: "RESOLVED" },
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "save_settings") {
    const updated = await updatePlatformSettings({
      upiId: String(body.upiId ?? "").trim(),
      upiName: String(body.upiName ?? "PulsePage").trim(),
      usdtAddress: String(body.usdtAddress ?? "").trim(),
      usdtNetwork: String(body.usdtNetwork ?? "TRC20 (Tron)").trim(),
      depositFeePercent: Number(body.depositFeePercent ?? 5),
      agencyPriceInr: Number(body.agencyPriceInr ?? 5000),
      supportEmail: String(body.supportEmail ?? "").trim(),
      supportPhone: String(body.supportPhone ?? "").trim(),
      supportWhatsapp: String(body.supportWhatsapp ?? "").trim(),
      supportTelegram: String(body.supportTelegram ?? "").trim(),
    });
    await logAudit({
      userId: auth.user.id,
      action: "ADMIN_SETTINGS_UPDATED",
    });
    return NextResponse.json({ platformSettings: updated });
  }

  if (action === "update_agency_order") {
    await prisma.agencyAccountOrder.update({
      where: { id: body.orderId },
      data: { status: String(body.status || "DELIVERED") },
    });
    return NextResponse.json({ ok: true });
  }

  if (action === "approve_topup") {
    const topup = await prisma.agencyWalletTopup.findUnique({ where: { id: body.topupId } });
    if (!topup || topup.status !== "PENDING") {
      return NextResponse.json({ error: "Top-up not found or already processed" }, { status: 404 });
    }
    await prisma.$transaction([
      prisma.agencyWalletTopup.update({ where: { id: topup.id }, data: { status: "APPROVED" } }),
      prisma.workspace.update({
        where: { id: topup.workspaceId },
        data: { agencyWalletUsd: { increment: topup.amountUsd } },
      }),
    ]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
}
