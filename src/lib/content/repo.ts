import "server-only";

import { cache } from "react";
import { query, toIso } from "@/lib/db";
import { DEFAULT_CONTENT } from "./defaults";
import { sanitizeFields, type FieldError } from "./sanitize";
import { ALL_SECTIONS, getSectionDef } from "./schema";
import type { SectionKey, SiteContent } from "./types";

interface SectionRow {
  key: string;
  data: unknown;
  updated_at: Date;
}

async function loadSections(): Promise<SectionRow[]> {
  const { rows } = await query<SectionRow>("SELECT key, data, updated_at FROM content_sections");
  return rows;
}

/** Current site content (saved edits merged over the defaults). Deduped per request. */
export const getContent = cache(async (): Promise<SiteContent> => {
  const saved = new Map((await loadSections()).filter((row) => row.data !== null).map((row) => [row.key, row.data]));
  const out: Record<string, unknown> = {};
  for (const section of ALL_SECTIONS) {
    const fallback = DEFAULT_CONTENT[section.key];
    out[section.key] = saved.has(section.key) ? sanitizeFields(section.fields, saved.get(section.key), "lenient", fallback).value : fallback;
  }
  return out as unknown as SiteContent;
});

export async function getContentMeta(): Promise<{ updatedAt: string | null; customised: SectionKey[] }> {
  const rows = await loadSections();
  const latest = rows.reduce<Date | null>((max, row) => (!max || row.updated_at > max ? row.updated_at : max), null);
  const customised = new Set(rows.filter((row) => row.data !== null).map((row) => row.key));
  return {
    updatedAt: latest ? toIso(latest) : null,
    customised: ALL_SECTIONS.map((s) => s.key).filter((key) => customised.has(key)),
  };
}

export type SaveResult<T = unknown> = { ok: true; value: T } | { ok: false; errors: FieldError[] };

export async function saveSection(key: string, input: unknown): Promise<SaveResult> {
  const def = getSectionDef(key);
  if (!def) return { ok: false, errors: [{ path: "", message: "Unknown section." }] };

  const { value, errors } = sanitizeFields(def.fields, input, "strict");
  if (errors.length) return { ok: false, errors };

  await query(
    `INSERT INTO content_sections (key, data, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [def.key, JSON.stringify(value)],
  );
  return { ok: true, value };
}

/** Drops the saved version of a section so it falls back to the default copy. */
export async function resetSection(key: string): Promise<SaveResult> {
  const def = getSectionDef(key);
  if (!def) return { ok: false, errors: [{ path: "", message: "Unknown section." }] };
  await query(
    `INSERT INTO content_sections (key, data, updated_at) VALUES ($1, NULL, now())
     ON CONFLICT (key) DO UPDATE SET data = NULL, updated_at = now()`,
    [def.key],
  );
  return { ok: true, value: DEFAULT_CONTENT[def.key] };
}
