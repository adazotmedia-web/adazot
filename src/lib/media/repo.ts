import "server-only";

import type { PoolClient } from "pg";
import { query, toIso, transaction } from "@/lib/db";
import { CHUNK_SIZE } from "@/lib/db/schema.mjs";
import type { MediaItem } from "./types";

export type { MediaItem };

interface MediaRow {
  id: string;
  file: string;
  kind: "image" | "video";
  mime: string;
  size: string; // bigint comes back as a string
  width: number | null;
  height: number | null;
  original_name: string;
  alt: string;
  created_at: Date;
}

const COLUMNS = "id, file, kind, mime, size, width, height, original_name, alt, created_at";

function fromRow(row: MediaRow): MediaItem {
  return {
    id: row.id,
    file: row.file,
    url: `/uploads/${row.file}`,
    kind: row.kind,
    mime: row.mime,
    size: Number(row.size),
    width: row.width ?? undefined,
    height: row.height ?? undefined,
    originalName: row.original_name,
    alt: row.alt,
    createdAt: toIso(row.created_at),
  };
}

export async function listMedia(): Promise<MediaItem[]> {
  const { rows } = await query<MediaRow>(`SELECT ${COLUMNS} FROM media ORDER BY created_at DESC`);
  return rows.map(fromRow);
}

export async function updateMediaAlt(id: string, alt: string): Promise<MediaItem | null> {
  const { rows } = await query<MediaRow>(`UPDATE media SET alt = $2 WHERE id = $1 RETURNING ${COLUMNS}`, [id, alt]);
  return rows[0] ? fromRow(rows[0]) : null;
}

/** Removes the library entry and its file (the pieces go with it via ON DELETE CASCADE). */
export async function deleteMedia(id: string): Promise<MediaItem | null> {
  const { rows } = await query<MediaRow>(`DELETE FROM media WHERE id = $1 RETURNING ${COLUMNS}`, [id]);
  return rows[0] ? fromRow(rows[0]) : null;
}

/* ── Writing files ───────────────────────────────────────────────────────── */

/**
 * Collects incoming bytes into fixed-size pieces and stores each one as soon
 * as it is full, so a large video never sits in memory as a whole.
 */
export class ChunkWriter {
  private pending: Buffer[] = [];
  private pendingBytes = 0;
  private seq = 0;
  size = 0;

  constructor(
    private readonly client: PoolClient,
    private readonly mediaId: string,
  ) {}

  async write(bytes: Uint8Array): Promise<void> {
    let data = Buffer.from(bytes); // copy: the caller may reuse its buffer
    while (data.length) {
      const take = Math.min(CHUNK_SIZE - this.pendingBytes, data.length);
      this.pending.push(data.subarray(0, take));
      this.pendingBytes += take;
      data = data.subarray(take);
      if (this.pendingBytes === CHUNK_SIZE) await this.flush();
    }
  }

  async flush(): Promise<void> {
    if (!this.pendingBytes) return;
    const chunk = Buffer.concat(this.pending, this.pendingBytes);
    await this.client.query("INSERT INTO media_chunks (media_id, seq, data) VALUES ($1, $2, $3)", [this.mediaId, this.seq++, chunk]);
    this.size += chunk.length;
    this.pending = [];
    this.pendingBytes = 0;
  }
}

export type NewMedia = Omit<MediaItem, "url" | "size" | "createdAt">;

/**
 * Saves a new library entry and its bytes in one transaction: `fill` writes
 * the file through the ChunkWriter, and nothing becomes visible unless the
 * whole file was stored.
 */
export async function createMedia(item: NewMedia, fill: (writer: ChunkWriter) => Promise<void>): Promise<MediaItem> {
  return transaction(async (client) => {
    await insertMediaRow(client, item);
    const writer = new ChunkWriter(client, item.id);
    await fill(writer);
    await writer.flush();
    const { rows } = await client.query<MediaRow>(`UPDATE media SET size = $2 WHERE id = $1 RETURNING ${COLUMNS}`, [item.id, writer.size]);
    return fromRow(rows[0]);
  });
}

function insertMediaRow(client: PoolClient, item: NewMedia) {
  return client.query(
    `INSERT INTO media (id, file, kind, mime, size, width, height, original_name, alt)
     VALUES ($1, $2, $3, $4, 0, $5, $6, $7, $8)`,
    [item.id, item.file, item.kind, item.mime, item.width ?? null, item.height ?? null, item.originalName, item.alt],
  );
}

/* ── Files that arrive in several parts ─────────────────────────────────── */

/**
 * Stores one part of a multi-part upload. `part` is 0-based and every part
 * but the last is exactly `partSize` bytes. Sending a part again replaces it,
 * so the browser can safely retry.
 */
export async function stageUploadPart(uploadId: string, part: number, partSize: number, data: Buffer): Promise<void> {
  const firstSeq = (part * partSize) / CHUNK_SIZE;
  await transaction(async (client) => {
    if (part === 0) {
      // Clear out uploads that were abandoned halfway.
      await client.query("DELETE FROM upload_chunks WHERE created_at < now() - interval '1 day'");
    }
    for (let i = 0; i * CHUNK_SIZE < data.length; i++) {
      await client.query(
        `INSERT INTO upload_chunks (upload_id, seq, data) VALUES ($1, $2, $3)
         ON CONFLICT (upload_id, seq) DO UPDATE SET data = EXCLUDED.data, created_at = now()`,
        [uploadId, firstSeq + i, data.subarray(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)],
      );
    }
  });
}

/** Size, piece count and first bytes of a staged upload. */
export async function inspectUpload(uploadId: string): Promise<{ size: number; pieces: number; head: Buffer }> {
  const { rows } = await query<{ size: string; pieces: number; head: Buffer | null }>(
    `SELECT coalesce(sum(length(data)), 0) AS size, count(*)::int AS pieces,
            (SELECT substring(data FROM 1 FOR 64) FROM upload_chunks WHERE upload_id = $1 AND seq = 0) AS head
     FROM upload_chunks WHERE upload_id = $1`,
    [uploadId],
  );
  return { size: Number(rows[0].size), pieces: rows[0].pieces, head: rows[0].head ?? Buffer.alloc(0) };
}

/** Joins a staged upload into one buffer (photos only; they are small). */
export async function readUpload(uploadId: string): Promise<Buffer> {
  const { rows } = await query<{ data: Buffer }>("SELECT data FROM upload_chunks WHERE upload_id = $1 ORDER BY seq", [uploadId]);
  return Buffer.concat(rows.map((row) => row.data));
}

/** Turns a staged upload into a library entry; the pieces move inside the database. */
export async function createMediaFromUpload(item: NewMedia, uploadId: string): Promise<MediaItem> {
  return transaction(async (client) => {
    await insertMediaRow(client, item);
    const { rows } = await client.query<MediaRow>(
      `WITH moved AS (DELETE FROM upload_chunks WHERE upload_id = $2 RETURNING seq, data),
            stored AS (INSERT INTO media_chunks (media_id, seq, data) SELECT $1, seq, data FROM moved RETURNING length(data) AS bytes)
       UPDATE media SET size = (SELECT coalesce(sum(bytes), 0) FROM stored) WHERE id = $1 RETURNING ${COLUMNS}`,
      [item.id, uploadId],
    );
    return fromRow(rows[0]);
  });
}

export async function discardUpload(uploadId: string): Promise<void> {
  await query("DELETE FROM upload_chunks WHERE upload_id = $1", [uploadId]);
}

/* ── Reading files ───────────────────────────────────────────────────────── */

export interface StoredFile {
  id: string;
  mime: string;
  size: number;
  createdAt: Date;
}

export async function findFile(file: string): Promise<StoredFile | null> {
  const { rows } = await query<{ id: string; mime: string; size: string; created_at: Date }>(
    "SELECT id, mime, size, created_at FROM media WHERE file = $1",
    [file],
  );
  const row = rows[0];
  return row ? { id: row.id, mime: row.mime, size: Number(row.size), createdAt: row.created_at } : null;
}

/** Streams bytes start..end (inclusive) of a stored file, a few pieces at a time. */
export function streamFile(mediaId: string, start: number, end: number): ReadableStream<Uint8Array> {
  const BATCH = 4; // pieces per query
  let seq = Math.floor(start / CHUNK_SIZE);
  const lastSeq = Math.floor(end / CHUNK_SIZE);

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (seq > lastSeq) {
        controller.close();
        return;
      }
      const to = Math.min(seq + BATCH - 1, lastSeq);
      const { rows } = await query<{ seq: number; data: Buffer }>(
        "SELECT seq, data FROM media_chunks WHERE media_id = $1 AND seq BETWEEN $2 AND $3 ORDER BY seq",
        [mediaId, seq, to],
      );
      if (rows.length !== to - seq + 1) {
        controller.error(new Error(`Stored file ${mediaId} is missing pieces ${seq}–${to}.`));
        return;
      }
      for (const row of rows) {
        const offset = row.seq * CHUNK_SIZE;
        const from = Math.max(start - offset, 0);
        const until = Math.min(end - offset + 1, row.data.length);
        controller.enqueue(new Uint8Array(row.data.buffer, row.data.byteOffset + from, until - from));
      }
      seq = to + 1;
    },
  });
}
