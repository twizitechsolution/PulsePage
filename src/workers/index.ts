import { Worker } from "bullmq";
import IORedis from "ioredis";
import { processMetaCapiDelivery } from "../lib/queue";
import { prisma } from "../lib/prisma";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

console.log("[PulsePage Worker] Starting BullMQ Meta CAPI worker...");

const worker = new Worker(
  "meta-capi",
  async (job) => {
    const { conversionEventId, sourceUrl } = job.data as {
      conversionEventId: string;
      sourceUrl: string;
    };
    await processMetaCapiDelivery(conversionEventId, sourceUrl);
  },
  { connection },
);

worker.on("completed", (job) => {
  console.log(`[PulsePage Worker] Completed CAPI job ${job.id}`);
});

worker.on("failed", (job, err) => {
  console.error(`[PulsePage Worker] Failed CAPI job ${job?.id}:`, err.message);
});

// Periodic cleanup every 1 hour: purge trashed pages > 24h and unused media > 30d
setInterval(async () => {
  try {
    const trashCutoff = new Date(Date.now() - 24 * 3600 * 1000);
    await prisma.landingPage.deleteMany({
      where: { status: "TRASHED", trashedAt: { lt: trashCutoff } },
    });
    const mediaCutoff = new Date(Date.now() - 30 * 86_400 * 1000);
    await prisma.mediaAsset.deleteMany({
      where: { lastUsedAt: { lt: mediaCutoff } },
    });
  } catch (err) {
    console.error("[PulsePage Worker] Cleanup error:", err);
  }
}, 3600 * 1000);
