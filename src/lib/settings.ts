import { prisma } from "./prisma";

export interface PlatformSettings {
  upiId: string;
  upiName: string;
  usdtAddress: string;
  usdtNetwork: string;
  depositFeePercent: number;
  agencyPriceInr: number;
  supportEmail: string;
  supportPhone: string;
  supportWhatsapp: string;
  supportTelegram: string;
}

const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  upiId: "",
  upiName: "PulsePage",
  usdtAddress: "",
  usdtNetwork: "TRC20 (Tron)",
  depositFeePercent: 5,
  agencyPriceInr: 5000,
  supportEmail: "support@pulsepage.io",
  supportPhone: "",
  supportWhatsapp: "",
  supportTelegram: "",
};

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const row = await prisma.adminSetting.findUnique({ where: { key: "platform_settings" } });
  if (!row || typeof row.valueJson !== "object" || row.valueJson === null) {
    return DEFAULT_PLATFORM_SETTINGS;
  }
  return { ...DEFAULT_PLATFORM_SETTINGS, ...(row.valueJson as Partial<PlatformSettings>) };
}

export async function updatePlatformSettings(patch: Partial<PlatformSettings>): Promise<PlatformSettings> {
  const current = await getPlatformSettings();
  const next = { ...current, ...patch };
  await prisma.adminSetting.upsert({
    where: { key: "platform_settings" },
    update: { valueJson: next as object },
    create: { key: "platform_settings", valueJson: next as object },
  });
  return next;
}
