"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { destroySession, requireAdmin } from "@/lib/auth/session";
import { getContent, resetSection, saveSection } from "@/lib/content/repo";
import type { FieldError } from "@/lib/content/sanitize";
import { ALL_SECTIONS } from "@/lib/content/schema";
import { deleteMedia, updateMediaAlt } from "@/lib/media/repo";
import { collectMediaUsage } from "@/lib/media/usage";
import { deleteSubmission, setSubmissionStatus, type SubmissionStatus } from "@/lib/submissions/repo";

/*
 * Every action re-checks the admin session itself. Server Actions are
 * public HTTP endpoints, so the page-level check alone is not enough.
 */

export type SectionResult = { ok: true; value: Record<string, unknown> } | { ok: false; errors: FieldError[] };
export type SimpleResult = { ok: true } | { ok: false; message: string };

function refreshSite() {
  // The home page and the metadata in the root layout both read content.
  revalidatePath("/", "layout");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function saveSectionAction(sectionKey: string, data: unknown): Promise<SectionResult> {
  await requireAdmin();
  const result = await saveSection(sectionKey, data);
  if (!result.ok) return result;
  refreshSite();
  return { ok: true, value: result.value as Record<string, unknown> };
}

export async function resetSectionAction(sectionKey: string): Promise<SectionResult> {
  await requireAdmin();
  const result = await resetSection(sectionKey);
  if (!result.ok) return result;
  refreshSite();
  return { ok: true, value: result.value as Record<string, unknown> };
}

export async function updateMediaAltAction(id: string, alt: string): Promise<SimpleResult> {
  await requireAdmin();
  const clean = String(alt ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, 200);
  const item = await updateMediaAlt(String(id), clean);
  if (!item) return { ok: false, message: "That file no longer exists." };
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMediaAction(id: string, url: string): Promise<SimpleResult> {
  await requireAdmin();
  const content = await getContent();
  const usedIn = collectMediaUsage(ALL_SECTIONS, content as unknown as Record<string, unknown>)[String(url)];
  if (usedIn?.length) {
    return { ok: false, message: `This file is still used in: ${usedIn.join("; ")}. Replace it there first.` };
  }
  const removed = await deleteMedia(String(id));
  if (!removed) return { ok: false, message: "That file no longer exists." };
  revalidatePath("/admin/media");
  return { ok: true };
}

const STATUSES: SubmissionStatus[] = ["new", "read", "archived"];

export async function setSubmissionStatusAction(ids: string[], status: SubmissionStatus): Promise<SimpleResult> {
  await requireAdmin();
  if (!STATUSES.includes(status) || !Array.isArray(ids)) return { ok: false, message: "Invalid request." };
  await setSubmissionStatus(ids.slice(0, 1000).map(String), status);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteSubmissionAction(id: string): Promise<SimpleResult> {
  await requireAdmin();
  const removed = await deleteSubmission(String(id));
  if (!removed) return { ok: false, message: "That inquiry was already deleted." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}
