import { findFile, streamFile } from "@/lib/media/repo";
import { UPLOAD_NAME_RE } from "@/lib/media/sniff";

/**
 * Serves files uploaded through the CMS from the database.
 * Supports HTTP Range requests, which browsers (Safari especially) need to
 * play and seek video. File names are random and never reused, so browsers
 * may cache them for a year; a CDN in front (e.g. Vercel's) keeps a copy for a
 * day, so a deleted file stops being served soon after.
 */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!UPLOAD_NAME_RE.test(file)) return new Response("Not found", { status: 404 });

  const stored = await findFile(file);
  if (!stored) return new Response("Not found", { status: 404 });
  const { size } = stored;

  const etag = `"${stored.id}-${size.toString(36)}"`;
  const baseHeaders: Record<string, string> = {
    "Content-Type": stored.mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, s-maxage=86400, immutable",
    ETag: etag,
    "Last-Modified": stored.createdAt.toUTCString(),
    "X-Content-Type-Options": "nosniff",
  };

  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: baseHeaders });
  }

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    let start = match?.[1] ? Number(match[1]) : NaN;
    let end = match?.[2] ? Number(match[2]) : NaN;
    if (Number.isNaN(start) && !Number.isNaN(end)) {
      // Suffix range: last N bytes.
      start = Math.max(size - end, 0);
      end = size - 1;
    } else if (Number.isNaN(end) || end >= size) {
      end = size - 1;
    }
    if (!match || Number.isNaN(start) || start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...baseHeaders, "Content-Range": `bytes */${size}` } });
    }
    return new Response(streamFile(stored.id, start, end), {
      status: 206,
      headers: { ...baseHeaders, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }

  if (size === 0) return new Response(null, { status: 200, headers: { ...baseHeaders, "Content-Length": "0" } });
  return new Response(streamFile(stored.id, 0, size - 1), { status: 200, headers: { ...baseHeaders, "Content-Length": String(size) } });
}
