import { randomBytes } from "node:crypto";
import { getAdminSession } from "@/lib/auth/session";
import { CHUNK_SIZE } from "@/lib/db/schema.mjs";
import { UPLOAD_PART_SIZE, uploadLimits, type UploadLimits } from "@/lib/media/limits";
import { createMedia, createMediaFromUpload, discardUpload, inspectUpload, readUpload, stageUploadPart, type NewMedia } from "@/lib/media/repo";
import { sniffFile, type SniffResult } from "@/lib/media/sniff";
import { isSameOrigin } from "@/lib/security";
import { slugify } from "@/lib/utils";

/**
 * Upload endpoint used by the CMS. The browser sends the raw file (no
 * multipart form) in parts of UPLOAD_PART_SIZE, one request each, so no
 * request goes over the hosting platform's body limit. Parts of a bigger file
 * wait in the database until the last one arrives; the file is then checked
 * and saved. Photos are re-encoded, which applies the camera's rotation and
 * strips metadata such as GPS location.
 *
 * Headers: x-file-name, x-file-size (whole file), x-parts, x-part (0-based)
 * and x-upload-id (a UUID shared by all parts, needed when x-parts > 1).
 *
 * Checks: same-origin request, valid admin session, size limits, and the
 * file's real type (magic bytes).
 */

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const mb = (bytes: number) => Math.round(bytes / 1024 / 1024);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INTERRUPTED = "Upload was interrupted. Please try again.";

class UploadError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function intHeader(request: Request, name: string, fallback: number): number {
  const value = request.headers.get(name);
  if (value === null) return fallback;
  return /^\d{1,12}$/.test(value) ? Number(value) : NaN;
}

/** Reads the whole request body, refusing anything over `maxBytes`. */
async function readBody(body: ReadableStream<Uint8Array>, maxBytes: number): Promise<Buffer> {
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    let result: ReadableStreamReadResult<Uint8Array>;
    try {
      result = await reader.read();
    } catch {
      throw new UploadError(400, INTERRUPTED);
    }
    if (result.done) return Buffer.concat(chunks, total);
    total += result.value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new UploadError(413, "Upload part is too large.");
    }
    chunks.push(result.value);
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ error: "Request blocked: invalid origin." }, 403);
  if (!(await getAdminSession())) return json({ error: "Your session has expired. Please sign in again." }, 401);
  if (!request.body) return json({ error: "No file received." }, 400);

  const limits = uploadLimits();
  const maxBytes = Math.max(limits.image, limits.video);
  const declared = Number(request.headers.get("content-length") ?? NaN);
  const fileSize = intHeader(request, "x-file-size", declared);
  const parts = intHeader(request, "x-parts", 1);
  const part = intHeader(request, "x-part", 0);
  const uploadId = request.headers.get("x-upload-id") ?? "";

  if (fileSize > maxBytes) return json({ error: `File is too large (max ${mb(maxBytes)} MB).` }, 413);
  if (declared > UPLOAD_PART_SIZE) return json({ error: "Upload part is too large." }, 413);
  if (!(fileSize > 0)) return json({ error: "No file received." }, 400);
  if (parts !== Math.ceil(fileSize / UPLOAD_PART_SIZE) || !(part >= 0 && part < parts) || (parts > 1 && !UUID_RE.test(uploadId))) {
    return json({ error: "Invalid upload request." }, 400);
  }

  let originalName = "upload";
  try {
    originalName = decodeURIComponent(request.headers.get("x-file-name") ?? "upload").slice(0, 200);
  } catch {
    /* keep default */
  }

  try {
    const data = await readBody(request.body, UPLOAD_PART_SIZE);
    const expected = part < parts - 1 ? UPLOAD_PART_SIZE : fileSize - part * UPLOAD_PART_SIZE;
    if (data.length !== expected) throw new UploadError(400, INTERRUPTED);

    // The first part shows what the file really is, so a wrong type or an
    // oversized file is refused before the rest is sent.
    if (part === 0) {
      const type = checkFile(data, fileSize, limits);
      if (parts === 1) return json({ item: await saveFile(newEntry(originalName, type), data, type) }, 201);
    }

    await stageUploadPart(uploadId, part, UPLOAD_PART_SIZE, data);
    if (part < parts - 1) return json({ received: part + 1 }, 202);

    // Last part: make sure every piece is here, then save the file.
    const staged = await inspectUpload(uploadId);
    if (staged.size !== fileSize || staged.pieces !== Math.ceil(fileSize / CHUNK_SIZE)) throw new UploadError(400, INTERRUPTED);
    const type = checkFile(staged.head, fileSize, limits);
    const entry = newEntry(originalName, type);
    const item = type.kind === "image" ? await saveFile(entry, await readUpload(uploadId), type) : await createMediaFromUpload(entry, uploadId);
    if (type.kind === "image") await discardUpload(uploadId).catch(() => undefined);
    return json({ item }, 201);
  } catch (error) {
    if (error instanceof UploadError) {
      if (parts > 1) await discardUpload(uploadId).catch(() => undefined);
      return json({ error: error.message }, error.status);
    }
    // Other failures (e.g. a database hiccup) keep the parts, so a retry can finish the upload.
    console.error("[upload] could not save the file", error);
    return json({ error: "The file could not be saved. Please try again." }, 500);
  }
}

/** Identifies the file from its first bytes and applies the limit for its kind. */
function checkFile(head: Uint8Array, fileSize: number, limits: UploadLimits): SniffResult {
  const type = sniffFile(head.subarray(0, 64));
  if (!type) throw new UploadError(415, "Unsupported file. Use JPG, PNG, WebP, AVIF or GIF images, or MP4/WebM videos.");
  if (fileSize > limits[type.kind]) {
    throw new UploadError(413, `${type.kind === "image" ? "Images" : "Videos"} can be up to ${mb(limits[type.kind])} MB.`);
  }
  return type;
}

function newEntry(originalName: string, type: SniffResult): NewMedia {
  const id = `${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
  const base = slugify(originalName.replace(/\.[^.]+$/, "")).slice(0, 48).replace(/-+$/, "") || type.kind;
  return { id, file: `${base}-${id}.${type.ext}`, kind: type.kind, mime: type.mime, originalName, alt: "" };
}

async function saveFile(entry: NewMedia, data: Buffer, type: SniffResult) {
  if (type.kind === "video") return createMedia(entry, (writer) => writer.write(data));
  const photo = await processImage(data, type);
  return createMedia({ ...entry, width: photo.width, height: photo.height }, (writer) => writer.write(photo.data));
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
    throw new UploadError(422, "That file looks damaged and could not be processed.");
  }
}
