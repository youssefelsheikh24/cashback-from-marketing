import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { inquiryFormSchema } from "@/lib/validations";
import { sendLeadNotificationEmail } from "@/lib/email";
import { broadcastNewLead } from "@/lib/sse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * PUBLIC endpoint — receives a client project inquiry.
 * 1. Validates + sanitizes every field on the server (never trusts the client).
 * 2. Persists a Lead (status "New").
 * 3. Creates an admin Notification.
 * 4. Broadcasts a realtime event to connected admin dashboards.
 * 5. Fires the admin email notification (best-effort; never blocks the client).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = inquiryFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check the form and try again.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const data = parsed.data;

    // Persist the lead. MongoDB stores services as a native array.
    const lead = await prisma.lead.create({
      data: {
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        brandName: data.brandName,
        services: data.services,
        projectDescription: data.projectDescription,
        budget: data.budget,
        timeline: data.timeline,
        mainGoal: data.mainGoal,
        source: data.source,
        additionalNotes: data.additionalNotes || null,
        status: "New",
      },
    });

    const serviceSummary =
      data.services.slice(0, 2).join(" + ") +
      (data.services.length > 2 ? ` +${data.services.length - 2}` : "");

    // Create the admin notification tied to this lead.
    const notification = await prisma.notification.create({
      data: {
        leadId: lead.id,
        title: "New Project Inquiry",
        message: `${data.fullName} submitted a new project inquiry.`,
        brand: data.brandName,
        service: serviceSummary,
        budget: data.budget,
      },
    });

    // Realtime push to any open admin dashboards (best-effort).
    try {
      broadcastNewLead(
        {
          id: lead.id,
          fullName: lead.fullName,
          brandName: lead.brandName,
          services: data.services,
          budget: lead.budget,
          status: lead.status,
          createdAt: lead.createdAt,
        },
        {
          id: notification.id,
          title: notification.title,
          message: notification.message,
          brand: notification.brand,
          service: notification.service,
          budget: notification.budget,
          isRead: notification.isRead,
          createdAt: notification.createdAt,
        }
      );
    } catch (e) {
      console.error("SSE broadcast failed (non-fatal):", e);
    }

    // Email notification — awaited but wrapped so a mail failure never breaks
    // the client's submission. Returns { sent } reflecting the true state.
    let emailSent = false;
    try {
      const result = await sendLeadNotificationEmail({
        id: lead.id,
        fullName: lead.fullName,
        email: lead.email,
        phone: lead.phone,
        brandName: lead.brandName,
        services: data.services,
        projectDescription: lead.projectDescription,
        budget: lead.budget,
        timeline: lead.timeline,
        mainGoal: lead.mainGoal,
        source: lead.source,
        additionalNotes: lead.additionalNotes,
      });
      emailSent = result.sent;
    } catch (e) {
      console.error("Email notification failed (non-fatal):", e);
    }

    return NextResponse.json(
      { success: true, leadId: lead.id, emailSent },
      { status: 201 }
    );
  } catch (error) {
    console.error("Inquiry submission error:", error);
    return NextResponse.json(
      { success: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
