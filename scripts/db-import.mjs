// Copies data saved by the old file-based storage into PostgreSQL:
//   content.json, submissions.json, media.json and the uploads/ folder.
// Rows that already exist in the database are left untouched, so running it
// twice is safe.
//
// Usage: npm run db:import            (reads ./storage)
//        npm run db:import -- <folder>
import { promises as fs } from "node:fs";
import path from "node:path";
import pg from "pg";
import { CHUNK_SIZE, SCHEMA_SQL } from "../src/lib/db/schema.mjs";

try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file: use the environment as is */
}

const folder = path.resolve(process.argv[2] || "storage");
const UPLOAD_NAME_RE = /^[a-z0-9][a-z0-9-]{0,90}\.(jpg|png|gif|webp|avif|mp4|webm|mov)$/;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env (see .env.example).");
  process.exit(1);
}

async function readJson(name) {
  try {
    return JSON.parse(await fs.readFile(path.join(folder, `${name}.json`), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw new Error(`${name}.json could not be read: ${error.message}`);
  }
}

const iso = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
};

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
const report = { sections: [0, 0], submissions: [0, 0], media: [0, 0], missingFiles: [] };

try {
  await fs.access(folder).catch(() => {
    throw new Error(`Folder not found: ${folder}`);
  });
  await client.connect();
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(72310405)");
  await client.query(SCHEMA_SQL);

  // Page content: one row per section.
  const content = await readJson("content");
  if (content) {
    const updatedAt = iso(content.updatedAt) ?? new Date().toISOString();
    for (const [key, data] of Object.entries(content)) {
      if (key === "updatedAt" || data === undefined) continue;
      const { rowCount } = await client.query(
        "INSERT INTO content_sections (key, data, updated_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (key) DO NOTHING",
        [key, JSON.stringify(data), updatedAt],
      );
      report.sections[rowCount ? 0 : 1]++;
    }
  }

  // Inquiries.
  for (const s of (await readJson("submissions")) ?? []) {
    const { rowCount } = await client.query(
      `INSERT INTO submissions (id, created_at, status, name, company, email, phone, interest, budget, message, consent_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (id) DO NOTHING`,
      [
        s.id,
        iso(s.createdAt) ?? new Date().toISOString(),
        ["new", "read", "archived"].includes(s.status) ? s.status : "new",
        s.name ?? "",
        s.company ?? "",
        s.email ?? "",
        s.phone ?? "",
        s.interest ?? "",
        s.budget ?? "",
        s.message ?? "",
        iso(s.consentAt),
      ],
    );
    report.submissions[rowCount ? 0 : 1]++;
  }

  // Media library + file bytes, stored in fixed-size pieces.
  for (const m of (await readJson("media")) ?? []) {
    const filePath = path.join(folder, "uploads", m.file ?? "");
    if (!UPLOAD_NAME_RE.test(m.file ?? "")) {
      report.missingFiles.push(String(m.file));
      continue;
    }
    let handle;
    try {
      handle = await fs.open(filePath, "r");
    } catch {
      report.missingFiles.push(m.file);
      continue;
    }
    try {
      const { size } = await handle.stat();
      const { rowCount } = await client.query(
        `INSERT INTO media (id, file, kind, mime, size, width, height, original_name, alt, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT DO NOTHING`,
        [m.id, m.file, m.kind, m.mime, size, m.width ?? null, m.height ?? null, m.originalName ?? "", m.alt ?? "", iso(m.createdAt) ?? new Date().toISOString()],
      );
      if (!rowCount) {
        report.media[1]++;
        continue;
      }
      const buffer = Buffer.alloc(CHUNK_SIZE);
      for (let seq = 0, position = 0; position < size; seq++) {
        const { bytesRead } = await handle.read(buffer, 0, CHUNK_SIZE, position);
        if (!bytesRead) break;
        await client.query("INSERT INTO media_chunks (media_id, seq, data) VALUES ($1, $2, $3)", [m.id, seq, Buffer.from(buffer.subarray(0, bytesRead))]);
        position += bytesRead;
      }
      report.media[0]++;
    } finally {
      await handle.close();
    }
  }

  await client.query("COMMIT");
  console.log(`Imported from ${folder}`);
  console.log(`  content sections: ${report.sections[0]} added, ${report.sections[1]} already in the database`);
  console.log(`  inquiries:        ${report.submissions[0]} added, ${report.submissions[1]} already in the database`);
  console.log(`  media files:      ${report.media[0]} added, ${report.media[1]} already in the database`);
  if (report.missingFiles.length) console.warn(`  skipped (file not found): ${report.missingFiles.join(", ")}`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Import failed, nothing was changed:", error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
