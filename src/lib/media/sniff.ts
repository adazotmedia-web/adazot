/**
 * Identifies an upload from its first bytes instead of trusting the file
 * name or the browser-supplied Content-Type. Only formats that browsers can
 * display natively are accepted. SVG is deliberately excluded (it can carry
 * scripts).
 */

export type SniffResult = { ext: string; mime: string; kind: "image" | "video" };

const ascii = (buf: Uint8Array, start: number, end: number) => String.fromCharCode(...buf.subarray(start, end));

export function sniffFile(buf: Uint8Array): SniffResult | null {
  if (buf.length < 12) return null;

  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg", kind: "image" };
  if (buf[0] === 0x89 && ascii(buf, 1, 4) === "PNG") return { ext: "png", mime: "image/png", kind: "image" };
  if (ascii(buf, 0, 6) === "GIF87a" || ascii(buf, 0, 6) === "GIF89a") return { ext: "gif", mime: "image/gif", kind: "image" };
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp", kind: "image" };
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return { ext: "webm", mime: "video/webm", kind: "video" };

  // ISO base media (MP4 / MOV / AVIF): bytes 4–8 are "ftyp", 8–12 the brand.
  if (ascii(buf, 4, 8) === "ftyp") {
    const brand = ascii(buf, 8, 12);
    if (brand === "avif" || brand === "avis") return { ext: "avif", mime: "image/avif", kind: "image" };
    if (brand === "qt  ") return { ext: "mov", mime: "video/quicktime", kind: "video" };
    if (/^(isom|iso[2-9]|mp4[12]|avc1|M4V |M4VH|M4VP|mmp4|dash|MSNV|f4v )$/.test(brand)) {
      return { ext: "mp4", mime: "video/mp4", kind: "video" };
    }
  }
  return null;
}

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

/** Stored upload names: lowercase slug + random id + known extension. */
export const UPLOAD_NAME_RE = /^[a-z0-9][a-z0-9-]{0,90}\.(jpg|png|gif|webp|avif|mp4|webm|mov)$/;
