import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const safeKey = path.basename(id);
  const asset = await prisma.mediaAsset.findUnique({ where: { storageKey: safeKey } });
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, safeKey));
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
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
  const asset = await prisma.mediaAsset.findFirst({
    where: { id, workspaceId: auth.workspace.id },
  });
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.mediaAsset.delete({ where: { id: asset.id } });
  await fs.unlink(path.join(UPLOAD_DIR, asset.storageKey)).catch(() => {});
  return NextResponse.json({ ok: true });
}
