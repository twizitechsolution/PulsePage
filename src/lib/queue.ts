import { Queue } from "bullmq";
import IORedis from "ioredis";
import { prisma } from "./prisma";
import { decryptSecret } from "./crypto";
import { sendMetaCapiEvent } from "./meta-capi";

let capiQueue: Queue | null = null;

function getRedisConnection() {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  try {
    return new IORedis(url, { maxRetriesPerRequest: null, lazyConnect: true });
  } catch {
    return null;
  }
}

export async function enqueueMetaCapiDelivery(conversionEventId: string, sourceUrl: string) {
  const redis = getRedisConnection();
  if (redis) {
    try {
      await redis.connect();
      if (!capiQueue) {
        capiQueue = new Queue("meta-capi", { connection: redis });
      }
      await capiQueue.add(
        "deliver",
        { conversionEventId, sourceUrl },
        { attempts: 4, backoff: { type: "exponential", delay: 5000 } },
      );
      return;
    } catch {
      // Redis unavailable in local dev — fall back to direct async processing
    }
  }

  await processMetaCapiDelivery(conversionEventId, sourceUrl);
}

export async function processMetaCapiDelivery(conversionEventId: string, sourceUrl: string) {
  const conv = await prisma.conversionEvent.findUnique({
    where: { id: conversionEventId },
    include: {
      trackingEvent: {
        include: { connection: true },
      },
    },
  });

  if (!conv || !conv.trackingEvent.connection) return;
  const conn = conv.trackingEvent.connection;

  let accessToken = "";
  try {
    accessToken = decryptSecret(conn.metaTokenEncrypted);
  } catch {
    await prisma.conversionEvent.update({
      where: { id: conv.id },
      data: {
        status: "FAILED",
        attempts: { increment: 1 },
        errorMessage: "Failed to decrypt Meta CAPI token",
      },
    });
    return;
  }

  const res = await sendMetaCapiEvent({
    pixelId: conv.pixelId,
    accessToken,
    eventName: conv.eventName,
    eventId: conv.eventId,
    eventTimeUnix: Math.floor(conv.trackingEvent.createdAt.getTime() / 1000),
    eventSourceUrl: sourceUrl,
    clientIp: conv.trackingEvent.ipAddress,
    userAgent: conv.trackingEvent.userAgent,
    fbp: conv.trackingEvent.fbp,
    fbc: conv.trackingEvent.fbc,
    externalId: conv.trackingEvent.visitorId,
    testEventCode: conn.testEventCode,
  });

  await prisma.conversionEvent.update({
    where: { id: conv.id },
    data: {
      status: res.ok ? "ACCEPTED" : "FAILED",
      attempts: { increment: 1 },
      httpStatus: res.httpStatus,
      responseBody: res.responseBody,
      errorMessage: res.errorMessage ?? null,
      sentAt: res.ok ? new Date() : null,
    },
  });
}
