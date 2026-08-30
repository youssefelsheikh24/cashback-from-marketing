import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkAdminAuth } from "@/lib/auth";
import { leadUpdateSchema } from "@/lib/validations";
import { broadcastStatusUpdate } from "@/lib/sse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET a single lead's full details (admin only). */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await checkAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const lead = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!lead) {
    return NextResponse.json(
      { success: false, error: "Lead not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, lead });
}

/** PATCH — update status and/or internal notes (admin only). */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await checkAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid update payload." },
      { status: 422 }
    );
  }

  const existing = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json(
      { success: false, error: "Lead not found" },
      { status: 404 }
    );
  }

  const lead = await prisma.lead.update({
    where: { id: params.id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.internalNotes !== undefined
        ? { internalNotes: parsed.data.internalNotes }
        : {}),
    },
  });

  if (parsed.data.status && parsed.data.status !== existing.status) {
    try {
      broadcastStatusUpdate(lead.id, lead.status);
    } catch (e) {
      console.error("SSE status broadcast failed (non-fatal):", e);
    }
  }

  return NextResponse.json({ success: true, lead });
}

/** DELETE — archive/remove a lead permanently (admin only). */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await checkAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const existing = await prisma.lead.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json(
      { success: false, error: "Lead not found" },
      { status: 404 }
    );
  }

  // Related notifications cascade-delete via the schema relation.
  await prisma.lead.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
