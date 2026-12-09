import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { buildAllTemplates } from "../src/lib/templates-catalog";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding PulsePage database...");

  // 1. Seed 100 Templates (clean up any legacy slugs first)
  await prisma.template.deleteMany({ where: { slug: { startsWith: "tpl-" } } });
  const templates = buildAllTemplates();
  for (const t of templates) {
    await prisma.template.upsert({
      where: { slug: t.slug },
      update: {
        name: t.name,
        category: t.category,
        topic: t.topic,
        layout: t.layout,
        minPlan: t.minPlan,
        orderIndex: t.orderIndex,
        previewIcon: t.previewIcon,
        paletteJson: t.palette as object,
        blocksJson: t.blocks as object[],
        html: t.html,
        css: t.css,
      },
      create: {
        slug: t.slug,
        name: t.name,
        category: t.category,
        topic: t.topic,
        layout: t.layout,
        minPlan: t.minPlan,
        orderIndex: t.orderIndex,
        previewIcon: t.previewIcon,
        paletteJson: t.palette as object,
        blocksJson: t.blocks as object[],
        html: t.html,
        css: t.css,
      },
    });
  }
  console.log(`Seeded ${templates.length} templates.`);

  // 2. Seed Admin User (configurable via ADMIN_EMAIL / ADMIN_PASSWORD)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@pulsepage.io").toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || "AdminPulse2026!";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPass, 12);
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: "PulsePage Admin",
        passwordHash: hash,
        emailVerified: true,
        isAdmin: true,
      },
    });
    await prisma.workspace.create({
      data: {
        name: "PulsePage HQ",
        planTier: "PRO",
        members: { create: { userId: admin.id, role: "OWNER" } },
      },
    });
  }

  // 3. Optional Demo User (only when SEED_DEMO=true)
  if (process.env.SEED_DEMO === "true") {
    const demoEmail = "demo@pulsepage.io";
    const existingDemo = await prisma.user.findUnique({ where: { email: demoEmail } });
    if (!existingDemo) {
      const hash = await bcrypt.hash("DemoPulse2026!", 12);
      const demo = await prisma.user.create({
        data: {
          email: demoEmail,
          name: "Demo User",
          passwordHash: hash,
          emailVerified: true,
        },
      });
      await prisma.workspace.create({
        data: {
          name: "Demo Workspace",
          planTier: "FREE",
          members: { create: { userId: demo.id, role: "OWNER" } },
        },
      });
    }
  }

  // 4. Seed Default Platform Settings (Admin can edit in /admin -> Settings)
  await prisma.adminSetting.upsert({
    where: { key: "platform_settings" },
    update: {},
    create: {
      key: "platform_settings",
      valueJson: {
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
      },
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
