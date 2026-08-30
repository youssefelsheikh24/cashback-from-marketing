import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkAdminAuth } from "@/lib/auth";
import { buildLeadWhere } from "@/lib/leadQuery";
import { formatFullDateTime } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Quote a value for CSV: wrap in quotes, escape embedded quotes, keep it on one
// cell even if it contains commas / newlines.
function csvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * GET /api/leads/export — admin only.
 * Streams a CSV (Excel-friendly) of leads, honouring the same q/status/sort
 * filters as the dashboard so the admin can export exactly what they see.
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

  const leads = await prisma.lead.findMany({
    where: buildLeadWhere(q, status),
    orderBy: { createdAt: sort },
  });

  const headers = [
    "Full Name",
    "Email",
    "Phone",
    "Brand / Company",
    "Services",
    "Project Description",
    "Budget",
    "Timeline",
    "Main Goal",
    "Heard About Us",
    "Additional Notes",
    "Status",
    "Submitted",
  ];

  const rows = leads.map((l) =>
    [
      l.fullName,
      l.email,
      l.phone,
      l.brandName,
      l.services.join("; "),
      l.projectDescription,
      l.budget,
      l.timeline,
      l.mainGoal,
      l.source,
      l.additionalNotes ?? "",
      l.status,
      formatFullDateTime(l.createdAt),
    ]
      .map(csvCell)
      .join(",")
  );

  // Prepend UTF-8 BOM so Excel renders Arabic / accents correctly.
  const csv = "﻿" + [headers.map(csvCell).join(","), ...rows].join("\r\n");

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cashback-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
