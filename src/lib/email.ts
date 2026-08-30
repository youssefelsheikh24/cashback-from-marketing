import nodemailer from "nodemailer";

interface EmailLeadData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  brandName: string;
  services: string[];
  projectDescription: string;
  budget: string;
  timeline: string;
  mainGoal: string;
  source: string;
  additionalNotes?: string | null;
}

// Minimal HTML escaping so lead-supplied text can't break the email markup.
function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Send the new-lead notification email to the CashBack admin.
 *
 * Integration point: configure SMTP_* env vars to send real email (Resend,
 * SendGrid, Mailgun, Gmail SMTP, etc). When SMTP is not configured we DON'T
 * pretend it was sent — we log the notification to the server console and
 * return { sent: false } so callers can report the true state.
 */
export async function sendLeadNotificationEmail(
  lead: EmailLeadData
): Promise<{ sent: boolean; messageId?: string }> {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || "CashBack Agency <inquiry@cashback.agency>";
  const to =
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.ADMIN_EMAIL ||
    "admin@cashback.agency";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const leadUrl = `${appUrl}/admin?leadId=${lead.id}`;

  const services = esc(lead.services.join(", "));
  const subject = `New CashBack Project Inquiry — ${lead.brandName}`;

  const row = (label: string, value: string, gold = false) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #181822;">
          <div style="font-size:11px;color:#8A8A9E;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">${label}</div>
          <div style="font-size:15px;color:${gold ? "#D4AF37" : "#FFFFFF"};font-weight:${gold ? 700 : 500};">${value}</div>
        </td>
      </tr>`;

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#050508;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="background:#111116;border:1px solid #252532;border-radius:14px;padding:36px;box-shadow:0 10px 30px rgba(0,0,0,.5);">
      <div style="text-align:center;border-bottom:1px solid #20202C;padding-bottom:22px;margin-bottom:12px;">
        <div style="font-size:26px;font-weight:800;letter-spacing:3px;color:#D4AF37;text-transform:uppercase;">CashBack</div>
        <div style="font-size:11px;letter-spacing:4px;color:#8A8A9E;text-transform:uppercase;margin-top:6px;">Advertising Agency</div>
      </div>
      <div style="text-align:center;margin:22px 0 6px;">
        <span style="display:inline-block;background:rgba(212,175,55,.15);border:1px solid #D4AF37;color:#F5DF90;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:6px 14px;border-radius:20px;">New Project Inquiry</span>
        <h2 style="font-size:22px;font-weight:600;margin:16px 0 8px;color:#fff;">${esc(lead.brandName)}</h2>
      </div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        ${row("Client Name", esc(lead.fullName))}
        ${row("Email", `<a href="mailto:${esc(lead.email)}" style="color:#F5DF90;text-decoration:none;">${esc(lead.email)}</a>`)}
        ${row("Phone", `<a href="tel:${esc(lead.phone)}" style="color:#F5DF90;text-decoration:none;">${esc(lead.phone)}</a>`)}
        ${row("Services", services)}
        ${row("Budget", esc(lead.budget), true)}
        ${row("Timeline", esc(lead.timeline))}
        ${row("Main Goal", esc(lead.mainGoal))}
        ${row("Heard About Us", esc(lead.source))}
      </table>
      <div style="background:#0B0B0E;border:1px solid #20202C;border-radius:8px;padding:16px;margin:18px 0;">
        <div style="font-size:11px;color:#8A8A9E;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Project Description</div>
        <div style="font-size:14px;color:#E0E0E6;line-height:1.6;white-space:pre-wrap;">${esc(lead.projectDescription)}</div>
      </div>
      ${
        lead.additionalNotes
          ? `<div style="background:#0B0B0E;border:1px solid #20202C;border-radius:8px;padding:16px;margin:18px 0;"><div style="font-size:11px;color:#8A8A9E;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;">Additional Notes</div><div style="font-size:14px;color:#B0B0C0;line-height:1.6;white-space:pre-wrap;">${esc(lead.additionalNotes)}</div></div>`
          : ""
      }
      <div style="text-align:center;margin-top:28px;">
        <a href="${leadUrl}" style="display:inline-block;background:linear-gradient(135deg,#F3E5AB 0%,#D4AF37 50%,#AA7C11 100%);color:#050508;font-size:14px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;padding:14px 34px;border-radius:8px;">View Lead &rarr;</a>
      </div>
    </div>
    <div style="text-align:center;font-size:12px;color:#555566;margin-top:24px;">Automated notification · CashBack Lead Management</div>
  </div>
</body></html>`;

  // No SMTP configured → log instead of faking a send.
  if (!host || !user || !pass) {
    console.log(`
==================================================
[EMAIL — DEV MODE: SMTP not configured, not sent]
To:       ${to}
Subject:  ${subject}
Client:   ${lead.fullName} (${lead.brandName})
Services: ${lead.services.join(", ")}
Budget:   ${lead.budget}
View:     ${leadUrl}
Configure SMTP_* in .env to send real emails.
==================================================
`);
    return { sent: false };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({ from, to, subject, html });
    console.log(`✓ Lead notification email sent: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("✗ Failed to send lead notification email:", error);
    return { sent: false };
  }
}
