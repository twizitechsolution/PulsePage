import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { signupCodeSchema } from "@/lib/validation";
import { sendOtpEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`signup-code:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = signupCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  await prisma.otpCode.create({
    data: {
      email,
      purpose: "SIGNUP",
      codeHash: sha256Hex(code),
      expiresAt: new Date(Date.now() + 10 * 60_000),
    },
  });

  const mailRes = await sendOtpEmail(email, code, "SIGNUP");

  return NextResponse.json({
    required: true,
    message: "Verification code sent to your email.",
    ...(mailRes.devMode ? { devCode: code } : {}),
  });
}
