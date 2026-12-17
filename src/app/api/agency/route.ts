import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlatformSettings } from "@/lib/settings";
import { z } from "zod";

const orderSchema = z.object({
  action: z.literal("order"),
  clientName: z.string().trim().min(1).max(80),
  niche: z.string().trim().min(1).max(40),
  quantity: z.number().int().min(1).max(5),
  currency: z.string().default("USD"),
  timezone: z.string().default("Asia/Kolkata"),
  accountName: z.string().trim().min(1).max(80),
  bmId1: z.string().trim().min(5).max(40),
  bmId2: z.string().trim().optional().nullable(),
  bmId3: z.string().trim().optional().nullable(),
});

const topupSchema = z.object({
  action: z.literal("topup"),
  amountUsd: z.number().min(100, "Minimum USDT deposit is $100."),
  txHash: z.string().trim().min(10, "Enter a valid TRC20 transaction hash."),
});

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [orders, topups, settings] = await Promise.all([
    prisma.agencyAccountOrder.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.agencyWalletTopup.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
    }),
    getPlatformSettings(),
  ]);

  return NextResponse.json({
    walletUsd: auth.workspace.agencyWalletUsd,
    settings: {
      priceInrPerAccount: settings.agencyPriceInr,
      replacementsIncluded: 3,
      depositFeePercent: settings.depositFeePercent,
      minDepositUsd: 100,
      usdtNetwork: settings.usdtNetwork,
      usdtAddress: settings.usdtAddress,
    },
    orders,
    topups,
  });
}

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);

  if (body?.action === "topup") {
    const parsed = topupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid top-up" }, { status: 400 });
    }
    const feeUsd = Number((parsed.data.amountUsd * 0.05).toFixed(2));
    const totalUsdt = Number((parsed.data.amountUsd + feeUsd).toFixed(2));
    const topup = await prisma.agencyWalletTopup.create({
      data: {
        workspaceId: auth.workspace.id,
        amountUsd: parsed.data.amountUsd,
        feeUsd,
        totalUsdt,
        txHash: parsed.data.txHash,
      },
    });
    return NextResponse.json({ topup }, { status: 201 });
  }

  if (body?.action === "replacement") {
    const orderId = String(body.orderId || "");
    const order = await prisma.agencyAccountOrder.findFirst({
      where: { id: orderId, workspaceId: auth.workspace.id },
    });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.replacementsLeft <= 0) {
      return NextResponse.json({ error: "No replacements remaining for this pack." }, { status: 400 });
    }
    const updated = await prisma.agencyAccountOrder.update({
      where: { id: order.id },
      data: {
        status: "REPLACEMENT_REQUESTED",
        replacementsLeft: { decrement: 1 },
      },
    });
    return NextResponse.json({ order: updated });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid order" }, { status: 400 });
  }

  const order = await prisma.agencyAccountOrder.create({
    data: {
      workspaceId: auth.workspace.id,
      clientName: parsed.data.clientName,
      niche: parsed.data.niche,
      quantity: parsed.data.quantity,
      currency: parsed.data.currency,
      timezone: parsed.data.timezone,
      accountName: parsed.data.accountName,
      bmId1: parsed.data.bmId1,
      bmId2: parsed.data.bmId2 || null,
      bmId3: parsed.data.bmId3 || null,
      amountInr: parsed.data.quantity * 5000,
    },
  });

  return NextResponse.json({ order }, { status: 201 });
}
