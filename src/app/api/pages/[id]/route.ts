import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, logAudit, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { renderBlocksToHtml, parseCustomHtmlForPublish, EditorBlock, PageSettings } from "@/lib/templates-catalog";
import { getEffectiveTrackingSlots } from "@/lib/plans";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
    include: {
      subdomain: true,
      customDomain: true,
      connection: { select: { id: true, label: true, conversionEvent: true, testEventCode: true } },
    },
  });

  if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });
  return NextResponse.json({ page });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  const existing = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (!existing) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const blocks: EditorBlock[] = Array.isArray(body.blocks) ? body.blocks : (existing.blocksJson as unknown as EditorBlock[]);
  const pageSettings: Partial<PageSettings> =
    body.pageSettings && typeof body.pageSettings === "object"
      ? body.pageSettings
      : (existing.pageSettings as unknown as Partial<PageSettings>);

  const trackingMode = body.trackingMode || existing.trackingMode;
  const connectionId = body.connectionId !== undefined ? body.connectionId : existing.connectionId;

  // Enforce Smart Tracking slot limits + 72-hour Free trial activation
  if (trackingMode === "TELEGRAM") {
    if (!connectionId) {
      return NextResponse.json({ error: "Select a Telegram channel connection for Smart Tracking." }, { status: 400 });
    }
    const conn = await prisma.trackingConnection.findFirst({
      where: { id: connectionId, workspaceId: auth.workspace.id },
    });
    if (!conn) return NextResponse.json({ error: "Selected connection not found." }, { status: 404 });

    // Start 72-hour trial if on FREE plan and unused
    if (auth.workspace.planTier === "FREE" && !auth.workspace.trialUsed) {
      const now = new Date();
      const ends = new Date(now.getTime() + 72 * 3600 * 1000);
      await prisma.workspace.update({
        where: { id: auth.workspace.id },
        data: { trialUsed: true, trialStartedAt: now, trialEndsAt: ends },
      });
      auth.workspace.trialUsed = true;
      auth.workspace.trialEndsAt = ends;
    }

    const slots = getEffectiveTrackingSlots(auth.workspace);
    const currentlyTracked = await prisma.landingPage.count({
      where: {
        workspaceId: auth.workspace.id,
        status: { not: "TRASHED" },
        trackingMode: "TELEGRAM",
        id: { not: existing.id },
      },
    });
    if (currentlyTracked >= slots) {
      return NextResponse.json(
        {
          error: `Smart Tracking limit reached (${currentlyTracked}/${slots} slots). Upgrade your plan or disable Smart Tracking on another page.`,
          code: "TRACKING_LIMIT",
        },
        { status: 403 },
      );
    }
  }

  const rendered =
    pageSettings.htmlPageMode && typeof pageSettings.customHtml === "string"
      ? parseCustomHtmlForPublish(pageSettings.customHtml, pageSettings.smartTrackingKey, pageSettings.smartTrackingCode)
      : renderBlocksToHtml(blocks, pageSettings);

  const updated = await prisma.landingPage.update({
    where: { id: existing.id },
    data: {
      name: typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 100) : existing.name,
      blocksJson: blocks as object[],
      pageSettings: pageSettings as object,
      html: rendered.html,
      css: rendered.css,
      trackingMode,
      pixelId: body.pixelId !== undefined ? body.pixelId : existing.pixelId,
      connectionId: trackingMode === "TELEGRAM" ? connectionId : null,
      instantRedirect: typeof body.instantRedirect === "boolean" ? body.instantRedirect : existing.instantRedirect,
      allowMetaTools: typeof body.allowMetaTools === "boolean" ? body.allowMetaTools : existing.allowMetaTools,
    },
    include: { subdomain: true, customDomain: true, connection: true },
  });

  return NextResponse.json({ page: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  const existing = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id, status: { not: "TRASHED" } },
  });
  if (!existing) return NextResponse.json({ error: "Page not found" }, { status: 404 });

  await prisma.landingPage.update({
    where: { id: existing.id },
    data: { status: "TRASHED", trashedAt: new Date() },
  });

  await logAudit({
    workspaceId: auth.workspace.id,
    userId: auth.user.id,
    action: "PAGE_TRASHED",
    entityType: "LandingPage",
    entityId: existing.id,
  });

  return NextResponse.json({ ok: true });
}
