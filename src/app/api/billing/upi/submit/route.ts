import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/plans";
import { z } from "zod";

const upiSchema = z.object({
  planTier: z.enum(["STARTER", "GROWTH", "PRO"]),
  billingPeriod: z.enum(["MONTHLY", "YEARLY"]),
  utrNumber: z.string().trim().regex(/^\d{12}$/, "Enter a valid 12-digit UPI UTR reference number."),
});

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = upiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid UTR" }, { status: 400 });
  }

  const plan = PLANS[parsed.data.planTier];
  const amountInr = parsed.data.billingPeriod === "YEARLY" ? plan.yearlyInr : plan.monthlyInr;

  const payment = await prisma.payment.create({
    data: {
      workspaceId: auth.workspace.id,
      provider: "UPI_MANUAL",
      planTier: parsed.data.planTier,
      billingPeriod: parsed.data.billingPeriod,
      amountInr,
      utrNumber: parsed.data.utrNumber,
      status: "PENDING",
    },
  });

  return NextResponse.json({
    payment,
    message: "UTR submitted. Our team will verify and activate your plan shortly.",
  }, { status: 201 });
}
