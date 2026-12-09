import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const supportSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(20).optional().nullable(),
  topic: z.string().trim().min(1).max(60),
  message: z.string().trim().min(5, "Please describe how we can help.").max(2000),
});

export async function POST(req: NextRequest) {
  const auth = await getAuthContext();
  const body = await req.json().catch(() => null);
  const parsed = supportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request" }, { status: 400 });
  }

  const ticket = await prisma.supportRequest.create({
    data: {
      workspaceId: auth?.workspace.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      topic: parsed.data.topic,
      message: parsed.data.message,
    },
  });

  return NextResponse.json({
    ok: true,
    ticketId: ticket.id,
    message: "Request received! Our support team will reply within 1 working day.",
  });
}
