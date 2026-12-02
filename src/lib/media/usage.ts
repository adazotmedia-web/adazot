import type { FieldDef, SectionDef } from "@/lib/content/schema";

/**
 * Maps every media URL referenced in the content to human-readable places
 * it is used, e.g. { "/uploads/reel-abc.mp4": ["Hero › Hero image or video"] }.
 */
export function collectMediaUsage(sections: SectionDef[], content: Record<string, unknown>): Record<string, string[]> {
  const usage: Record<string, string[]> = {};
  const add = (src: unknown, where: string) => {
    if (typeof src !== "string" || !src) return;
    (usage[src] ??= []).push(where);
  };

  const walk = (fields: FieldDef[], value: unknown, label: string) => {
    if (typeof value !== "object" || value === null) return;
    const obj = value as Record<string, unknown>;
    for (const field of fields) {
      const where = `${label} › ${field.label}`;
      if (field.kind === "media") {
        const media = obj[field.key] as { src?: unknown; poster?: unknown } | undefined;
        add(media?.src, where);
        add(media?.poster, `${where} (poster)`);
      } else if (field.kind === "list" && Array.isArray(obj[field.key])) {
        (obj[field.key] as unknown[]).forEach((item, i) => walk(field.fields, item, `${label} › ${field.itemLabel} ${i + 1}`));
      }
    }
  };

  for (const section of sections) walk(section.fields, content[section.key], section.label);
  return usage;
}
