import { z } from "zod";
import { META_STANDARD_EVENTS } from "./plans";

export const signupCodeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(10, "Use at least 10 characters for your password."),
  phone: z
    .string()
    .optional()
    .transform((v) => (v ? v.replace(/\D/g, "") : ""))
    .refine((v) => !v || /^[6-9]\d{9}$/.test(v), {
      message: "Please enter a valid 10-digit Indian mobile number, or leave it empty.",
    }),
});

export const signupSchema = signupCodeSchema.extend({
  code: z.string().regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
  name: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code."),
  password: z.string().min(10, "Use at least 10 characters for your new password."),
});

export const subdomainSchema = z.object({
  name: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Subdomain must be at least 3 characters.")
    .max(32, "Subdomain must be at most 32 characters.")
    .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, "Use lowercase letters, numbers, and hyphens only."),
});

export const createPageSchema = z.object({
  name: z.string().trim().min(1, "Page name is required.").max(100),
  subdomainId: z.string().min(1).optional(),
  subdomainName: z.string().trim().toLowerCase().optional(),
  templateId: z.string().optional(),
});

export const connectionSchema = z.object({
  label: z.string().trim().min(1, "Connection name is required.").max(80),
  telegramChatId: z
    .string()
    .trim()
    .regex(/^-100\d{6,16}$|^@\w{4,32}$/, "Enter a valid Telegram channel ID (e.g. -1001234567890)."),
  botToken: z
    .string()
    .trim()
    .regex(/^\d{6,12}:[A-Za-z0-9_-]{25,60}$/, "Enter a valid Telegram Bot token.")
    .optional(),
  metaPixelId: z
    .string()
    .trim()
    .regex(/^\d{10,20}$/, "Enter a valid numeric Meta Pixel ID."),
  metaToken: z.string().trim().min(20, "Enter a valid Meta Conversions API token.").optional(),
  testEventCode: z.string().trim().max(40).optional().nullable(),
  conversionEvent: z.enum(META_STANDARD_EVENTS).default("Subscribe"),
  countRepeats: z.boolean().default(false),
  autoApprove: z.boolean().default(true),
});
