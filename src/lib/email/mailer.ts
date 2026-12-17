import { randomUUID } from "node:crypto";
import { getSqliteDb } from "../db/sqlite-store";

export interface TransactionalEmailInput {
  to: string;
  subject: string;
  text: string;
  organizationId?: string | null;
  template: "welcome" | "assessment_completed" | "payment_receipt";
}

export async function sendTransactionalEmail(
  input: TransactionalEmailInput
): Promise<{ status: "sent_resend" | "logged_local_dev"; id: string }> {
  const id = randomUUID();
  const now = new Date().toISOString();
  const resendKey = process.env.RESEND_API_KEY;
  let status: "sent_resend" | "logged_local_dev" = "logged_local_dev";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.ORGX_FROM_EMAIL || "ORGX <noreply@orgx.local>",
          to: [input.to],
          subject: input.subject,
          text: input.text,
        }),
      });
      if (res.ok) {
        status = "sent_resend";
      }
    } catch {
      status = "logged_local_dev";
    }
  }

  const db = getSqliteDb();
  db.prepare(
    `insert into email_logs (id, organization_id, recipient_email, template, subject, body_preview, status, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.organizationId ?? null,
    input.to,
    input.template,
    input.subject,
    input.text.slice(0, 400),
    status,
    now
  );

  return { status, id };
}
