import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkAdminAuth } from "@/lib/auth";
import { LEAD_STATUSES } from "@/lib/constants";
import { buildLeadWhere } from "@/lib/leadQuery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/leads — admin only.
 * Query params: q (search), status (filter), sort (newest|oldest).
 * Returns the filtered leads plus an all-time stats summary for the overview.
 */
export async function GET(req: NextRequest) {
  const session = await checkAdminAuth(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const status = searchParams.get("status") || "";
  const sort = searchParams.get("sort") === "oldest" ? "asc" : "desc";

  const where = buildLeadWhere(q, status);

  // Stats: total + one count per status (robust across DB providers).
  const [leads, total, ...statusCounts] = await Promise.all([
    prisma.lead.findMany({ where, orderBy: { createdAt: sort } }),
    prisma.lead.count(),
    ...LEAD_STATUSES.map((s) => prisma.lead.count({ where: { status: s } })),
  ]);

  const stats: Record<string, number> = { total };
  LEAD_STATUSES.forEach((s, i) => {
    stats[s] = statusCounts[i];
  });

  return NextResponse.json({ success: true, stats, leads });
}
