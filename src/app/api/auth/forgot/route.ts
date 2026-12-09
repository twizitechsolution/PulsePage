import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sha256Hex } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";
import { sendOtpEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`forgot:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = forgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  let devCode: string | undefined;

  if (user) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await prisma.otpCode.create({
      data: {
        email,
        purpose: "RESET",
        codeHash: sha256Hex(code),
        expiresAt: new Date(Date.now() + 10 * 60_000),
      },
    });
    const mailRes = await sendOtpEmail(email, code, "RESET");
    if (mailRes.devMode) {
      devCode = code;
    }
  }

  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a 6-digit reset code has been sent.",
    ...(devCode ? { devCode } : {}),
  });
}
