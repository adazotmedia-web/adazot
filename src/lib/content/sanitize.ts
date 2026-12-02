import type { FieldDef, TextFormat } from "./schema";
import type { MediaKind, MediaRef } from "./types";

/**
 * Validates/normalises editor input against the schema.
 *
 *  - "strict" (saving): reports every problem so the editor can show it.
 *  - "lenient" (reading stored JSON): never fails; trims, truncates and fills
 *    missing keys from the fallback so the site always gets a valid shape.
 */

export type SanitizeMode = "strict" | "lenient";

export interface FieldError {
  path: string;
  message: string;
}

type Obj = Record<string, unknown>;

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

const FORMAT_CHECKS: Record<Exclude<TextFormat, "plain">, { test: (v: string) => boolean; message: string }> = {
  email: { test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), message: "must be a valid email address" },
  phone: { test: (v) => /^\+?[0-9][0-9\s().-]{5,24}$/.test(v), message: "must be a phone number (digits, spaces, +, -)" },
  url: { test: (v) => isHttpsUrl(v), message: "must be a full https:// link" },
  number: { test: (v) => /^-?\d{1,3}(\.\d{1,10})?$/.test(v), message: "must be a decimal number, e.g. 19.0760" },
};

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Only same-site paths (e.g. /uploads/x.jpg, /videos/reel.mp4) or https URLs. */
export function isSafeMediaSrc(src: string): boolean {
  if (src === "") return true;
  if (src.length > 1000) return false;
  if (src.startsWith("/")) {
    return !src.startsWith("//") && !src.includes("..") && /^\/[A-Za-z0-9._~\-/%]+$/.test(src);
  }
  return isHttpsUrl(src);
}

export function mediaKindFromSrc(src: string, accept: "image" | "video" | "any" = "any"): MediaKind | "" {
  if (!src) return "";
  const path = src.split(/[?#]/)[0];
  if (VIDEO_EXT.test(path)) return "video";
  if (IMAGE_EXT.test(path)) return "image";
  return accept === "video" ? "video" : "image";
}

function cleanText(value: unknown, multiline: boolean): string {
  let text = typeof value === "string" ? value : value == null ? "" : String(value);
  text = text.replace(/\r\n?/g, "\n").replace(CONTROL_CHARS, "");
  if (!multiline) text = text.replace(/\n+/g, " ");
  else text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim();
}

function isObj(value: unknown): value is Obj {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function sanitizeFields(
  fields: FieldDef[],
  input: unknown,
  mode: SanitizeMode,
  fallback?: unknown,
  basePath = "",
  baseLabel = "",
): { value: Obj; errors: FieldError[] } {
  const source = isObj(input) ? input : {};
  const fb = isObj(fallback) ? fallback : {};
  const value: Obj = {};
  const errors: FieldError[] = [];

  for (const field of fields) {
    const path = basePath ? `${basePath}.${field.key}` : field.key;
    const label = baseLabel ? `${baseLabel} › ${field.label}` : field.label;
    // A key that is missing entirely (e.g. added in a later version) takes the fallback.
    const raw = field.key in source ? source[field.key] : fb[field.key];
    const fail = (message: string) => errors.push({ path, message: `${label} ${message}` });

    switch (field.kind) {
      case "text":
      case "textarea": {
        let text = cleanText(raw, field.kind === "textarea");
        if (text.length > field.max) {
          if (mode === "strict") fail(`is too long (${text.length}/${field.max} characters)`);
          text = text.slice(0, field.max);
        }
        if (field.required && !text && mode === "strict") fail("is required");
        const format = field.kind === "text" ? field.format : undefined;
        if (text && format && format !== "plain" && !FORMAT_CHECKS[format].test(text)) {
          if (mode === "strict") fail(FORMAT_CHECKS[format].message);
          else text = "";
        }
        value[field.key] = text;
        break;
      }

      case "heading":
        // Layout only — nothing to store.
        break;

      case "toggle": {
        value[field.key] = raw === true || raw === "true";
        break;
      }

      case "media": {
        const m = isObj(raw) ? raw : {};
        let src = cleanText(m.src, false);
        let poster = cleanText(m.poster, false);
        if (!isSafeMediaSrc(src)) {
          if (mode === "strict") fail("must be an uploaded file, a /path on this site, or an https:// link");
          src = "";
        }
        if (!isSafeMediaSrc(poster) || (poster && mediaKindFromSrc(poster) !== "image")) {
          if (mode === "strict") fail("poster must be an image");
          poster = "";
        }
        const type = mediaKindFromSrc(src, field.accept);
        if (src && field.accept !== "any" && type !== field.accept && mode === "strict") {
          fail(`must be ${field.accept === "image" ? "an image" : "a video"}`);
        }
        const media: MediaRef = {
          src,
          type,
          alt: cleanText(m.alt, false).slice(0, 200),
          poster: type === "video" ? poster : "",
        };
        value[field.key] = media;
        break;
      }

      case "list": {
        let items = Array.isArray(raw) ? raw : [];
        if (items.length > field.max) {
          if (mode === "strict") fail(`can have at most ${field.max} items`);
          items = items.slice(0, field.max);
        }
        if (items.length < field.min && mode === "strict") {
          fail(`needs at least ${field.min} item${field.min === 1 ? "" : "s"}`);
        }
        value[field.key] = items.map((item, index) => {
          const result = sanitizeFields(
            field.fields,
            item,
            mode,
            undefined,
            `${path}.${index}`,
            `${label} › ${field.itemLabel} ${index + 1}`,
          );
          errors.push(...result.errors);
          return result.value;
        });
        break;
      }
    }
  }

  return { value, errors };
}
