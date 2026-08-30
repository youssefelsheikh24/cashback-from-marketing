import { LEAD_STATUSES } from "@/lib/constants";
import type { Prisma } from "@prisma/client";

/** Build the Mongo filter from search (q) + status query params. */
export function buildLeadWhere(q: string, status: string): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {};

  if (status && LEAD_STATUSES.includes(status as (typeof LEAD_STATUSES)[number])) {
    where.status = status;
  }

  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { brandName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
    ];
  }

  return where;
}
