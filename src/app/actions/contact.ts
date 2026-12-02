"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { CONTACT_LIMITS, validateContact, type ContactField, type ContactState, type ContactValues } from "@/lib/contact";
import { clientIp, rateLimit } from "@/lib/security";
import { addSubmission, type Submission } from "@/lib/submissions/repo";

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function read(formData: FormData, key: ContactField): string {
  const value = formData.get(key);
  const text = typeof value === "string" ? value.replace(CONTROL_CHARS, "").trim() : "";
  // Over-long input is rejected by validation, but never store more than 2× the limit.
  return text.slice(0, CONTACT_LIMITS[key] * 2);
}

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values: ContactValues = {
    name: read(formData, "name"),
    company: read(formData, "company"),
    email: read(formData, "email"),
    phone: read(formData, "phone"),
    interest: read(formData, "interest"),
    message: read(formData, "message"),
    consent: formData.get("consent") === "on" || formData.get("consent") === "true",
  };

  // Spam traps: a hidden field humans never fill, and forms submitted
  // faster than a person could type. Bots get a fake "success".
  const honeypot = formData.get("website");
  const startedAt = Number(formData.get("startedAt"));
  if ((typeof honeypot === "string" && honeypot.length > 0) || (startedAt > 0 && Date.now() - startedAt < 2500)) {
    return { status: "success", at: Date.now() };
  }

  const fieldErrors = validateContact(values);
  if (Object.keys(fieldErrors).length) {
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const ip = clientIp(await headers());
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000).ok) {
    return {
      status: "error",
      message: "You've sent several inquiries in a short time. Please try again in a few minutes, or reach us on WhatsApp.",
    };
  }

  try {
    const { consent: _consent, ...fields } = values;
    void _consent;
    const submission = await addSubmission({ ...fields, consentAt: new Date().toISOString() });
    after(() => notifyWebhook(submission));
  } catch (error) {
    console.error("[contact] could not save submission", error);
    return { status: "error", message: "Sorry, something went wrong on our side. Please try again, or reach us on WhatsApp." };
  }

  return { status: "success", at: Date.now() };
}

/** Optional: ping Slack/Discord/Zapier/Make when a new inquiry arrives (CONTACT_WEBHOOK_URL). */
async function notifyWebhook(submission: Submission) {
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) return;
  const summary = `New inquiry from ${submission.name} (${submission.company}) <${submission.email}>${submission.interest ? ` about ${submission.interest}` : ""}`;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: summary, content: summary, submission }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (error) {
    console.error("[contact] webhook notification failed", error);
  }
}
