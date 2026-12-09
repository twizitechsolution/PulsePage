import { NextRequest, NextResponse } from "next/server";
import { getAuthContext, verifyCsrf } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import dns from "node:dns/promises";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!verifyCsrf(req, auth.csrfToken)) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }
  const { id } = await params;

  const page = await prisma.landingPage.findFirst({
    where: { id, workspaceId: auth.workspace.id },
    include: { customDomain: true },
  });
  if (!page?.customDomain) {
    return NextResponse.json({ error: "Custom domain not configured" }, { status: 404 });
  }

  const dom = page.customDomain;
  let verified = false;
  let errMsg = "";

  try {
    const txtRecords = await dns.resolveTxt(`_pulsepage.${dom.host}`);
    const flat = txtRecords.flat();
    if (flat.includes(dom.verificationCode)) {
      verified = true;
    } else {
      errMsg = "TXT record found, but verification code does not match yet.";
    }
  } catch {
    errMsg = `DNS TXT record _pulsepage.${dom.host} not found yet. DNS propagation can take a few minutes.`;
  }

  const updated = await prisma.customDomain.update({
    where: { id: dom.id },
    data: {
      status: verified ? "ACTIVE" : "PENDING_DNS",
      sslProvisioned: verified,
      verifiedAt: verified ? new Date() : null,
      lastError: verified ? null : errMsg,
    },
  });

  if (!verified) {
    return NextResponse.json({ error: errMsg, domain: updated }, { status: 400 });
  }

  return NextResponse.json({ domain: updated });
}
