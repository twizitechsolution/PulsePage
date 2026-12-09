import nodemailer from "nodemailer";

export async function sendOtpEmail(to: string, code: string, purpose: "SIGNUP" | "RESET") {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.info(`[PulsePage DEV OTP] ${purpose} code for ${to}: ${code}`);
    return { sent: false, devMode: true };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });

  const subject =
    purpose === "SIGNUP"
      ? `${code} is your PulsePage verification code`
      : `${code} is your PulsePage password reset code`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="margin:0 0 12px;color:#0f172a;">PulsePage</h2>
      <p style="margin:0 0 16px;color:#475569;font-size:14px;">
        ${purpose === "SIGNUP" ? "Use the 6-digit code below to verify your email address:" : "Use the 6-digit code below to reset your password:"}
      </p>
      <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#4f46e5;padding:14px 18px;background:#f8fafc;border-radius:10px;text-align:center;">
        ${code}
      </div>
      <p style="margin:16px 0 0;color:#64748b;font-size:12px;">
        This code expires in 10 minutes. If you did not request this, you can safely ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "PulsePage <no-reply@pulsepage.io>",
    to,
    subject,
    html,
  });

  return { sent: true, devMode: false };
}
