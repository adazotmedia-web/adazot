import { randomBytes } from "node:crypto";
import { getAdminSession } from "@/lib/auth/session";
import { uploadLimits } from "@/lib/media/limits";
import { createMedia, type MediaItem } from "@/lib/media/repo";
import { sniffFile, type SniffResult } from "@/lib/media/sniff";
import { isSameOrigin } from "@/lib/security";
import { slugify } from "@/lib/utils";

/**
 * Upload endpoint used by the CMS. The browser sends the raw file as the
 * request body (no multipart). Videos are written to the database piece by
 * piece as they arrive, so large files never sit in memory; photos are
 * re-encoded first, which applies the camera's rotation and strips metadata
 * such as GPS location.
 *
 * Checks: same-origin request, valid admin session, size limit, and the
 * file's real type (magic bytes).
 */

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const mb = (bytes: number) => Math.round(bytes / 1024 / 1024);

class TooLarge extends Error {
  constructor(readonly message: string) {
    super(message);
  }
}
class Interrupted extends Error {}
class Damaged extends Error {}

/** Reads the request body chunk by chunk, enforcing a byte limit. */
function bodyReader(body: ReadableStream<Uint8Array>, maxBytes: number) {
  const reader = body.getReader();
  let total = 0;
  let limit = maxBytes;
  let tooLarge = `File is too large (max ${mb(maxBytes)} MB).`;
  return {
    /** Tightens the limit once the file type is known. */
    limitTo(bytes: number, message: string) {
      limit = bytes;
      tooLarge = message;
      if (total > limit) throw new TooLarge(tooLarge);
    },
    async next(): Promise<Uint8Array | null> {
      let result: ReadableStreamReadResult<Uint8Array>;
      try {
        result = await reader.read();
      } catch {
        throw new Interrupted();
      }
      if (result.done) return null;
      total += result.value.byteLength;
      if (total > limit) {
        await reader.cancel().catch(() => undefined);
        throw new TooLarge(tooLarge);
      }
      return result.value;
    },
    cancel: () => reader.cancel().catch(() => undefined),
  };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "Request blocked: invalid origin." }, 403);
  if (!(await getAdminSession())) return json({ error: "Your session has expired. Please sign in again." }, 401);
  if (!request.body) return json({ error: "No file received." }, 400);

  const limits = uploadLimits();
  const maxBytes = Math.max(limits.image, limits.video);
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    return json({ error: `File is too large (max ${mb(maxBytes)} MB).` }, 413);
  }

  let originalName = "upload";
  try {
    originalName = decodeURIComponent(request.headers.get("x-file-name") ?? "upload").slice(0, 200);
  } catch {
    /* keep default */
  }

  const body = bodyReader(request.body, maxBytes);
  const received: Uint8Array[] = [];

  try {
    // Read until the first bytes are in, then identify the file from them.
    let headLength = 0;
    while (headLength < 64) {
      const chunk = await body.next();
      if (!chunk) break;
      received.push(chunk);
      headLength += chunk.byteLength;
    }
    const type = sniffFile(Buffer.concat(received).subarray(0, 64));
    if (!type) {
      await body.cancel();
      return json({ error: "Unsupported file. Use JPG, PNG, WebP, AVIF or GIF images, or MP4/WebM videos." }, 415);
    }
    body.limitTo(limits[type.kind], `${type.kind === "image" ? "Images" : "Videos"} can be up to ${mb(limits[type.kind])} MB.`);

    const id = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
    const base = slugify(originalName.replace(/\.[^.]+$/, "")).slice(0, 48).replace(/-+$/, "") || type.kind;
    const entry = { id, file: `${base}-${id}.${type.ext}`, kind: type.kind, mime: type.mime, originalName, alt: "" };

    let item: MediaItem;
    if (type.kind === "image") {
      // Photos are small enough to process in memory (MAX_IMAGE_MB).
      for (let chunk = await body.next(); chunk; chunk = await body.next()) received.push(chunk);
      const photo = await processImage(Buffer.concat(received), type);
      item = await createMedia({ ...entry, width: photo.width, height: photo.height }, (writer) => writer.write(photo.data));
    } else {
      item = await createMedia(entry, async (writer) => {
        for (const chunk of received.splice(0)) await writer.write(chunk);
        for (let chunk = await body.next(); chunk; chunk = await body.next()) await writer.write(chunk);
      });
    }
    return json({ item }, 201);
  } catch (error) {
    await body.cancel();
    if (error instanceof TooLarge) return json({ error: error.message }, 413);
    if (error instanceof Interrupted) return json({ error: "Upload was interrupted. Please try again." }, 400);
    if (error instanceof Damaged) return json({ error: "That file looks damaged and could not be processed." }, 422);
    console.error("[upload] could not save the file", error);
    return json({ error: "The file could not be saved. Please try again." }, 500);
  }
}

async function processImage(input: Buffer, type: SniffResult): Promise<{ data: Buffer; width?: number; height?: number }> {
  try {
    const { default: sharp } = await import("sharp");
    if (type.ext === "gif") {
      // Keep animation intact; just read the dimensions.
      const meta = await sharp(input, { animated: true }).metadata();
      return { data: input, width: meta.width, height: meta.pageHeight ?? meta.height };
    }
    let pipeline = sharp(input, { limitInputPixels: 100_000_000 })
      .rotate()
      .resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true });
    if (type.ext === "jpg") pipeline = pipeline.jpeg({ quality: 86, mozjpeg: true });
    else if (type.ext === "png") pipeline = pipeline.png({ compressionLevel: 9 });
    else if (type.ext === "webp") pipeline = pipeline.webp({ quality: 86 });
    else pipeline = pipeline.avif({ quality: 62 });
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch (error) {
    console.error("[upload] image processing failed", error);
    throw new Damaged();
  }
}
