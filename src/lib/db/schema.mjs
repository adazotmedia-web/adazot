/**
 * PostgreSQL tables for the site. Every statement is idempotent, so this runs
 * safely on each server start (src/lib/db/index.ts) and from
 * `npm run db:setup` / `npm run db:import`.
 */
export const SCHEMA_SQL = /* sql */ `
-- Page text and media references, one row per CMS section.
-- data = NULL means "restored to the built-in default copy".
CREATE TABLE IF NOT EXISTS content_sections (
  key         text PRIMARY KEY,
  data        jsonb,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Contact-form inquiries.
CREATE TABLE IF NOT EXISTS submissions (
  id          uuid PRIMARY KEY,
  created_at  timestamptz NOT NULL DEFAULT now(),
  status      text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived')),
  name        text NOT NULL,
  company     text NOT NULL DEFAULT '',
  email       text NOT NULL,
  phone       text NOT NULL DEFAULT '',
  interest    text NOT NULL DEFAULT '',
  budget      text NOT NULL DEFAULT '',
  message     text NOT NULL,
  consent_at  timestamptz
);
CREATE INDEX IF NOT EXISTS submissions_created_at_idx ON submissions (created_at DESC);

-- Photos and videos uploaded in the admin.
CREATE TABLE IF NOT EXISTS media (
  id             text PRIMARY KEY,
  file           text NOT NULL UNIQUE,
  kind           text NOT NULL CHECK (kind IN ('image', 'video')),
  mime           text NOT NULL,
  size           bigint NOT NULL,
  width          integer,
  height         integer,
  original_name  text NOT NULL DEFAULT '',
  alt            text NOT NULL DEFAULT '',
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS media_created_at_idx ON media (created_at DESC);

-- The file bytes, split into fixed-size pieces so big videos can be stored
-- and streamed (including seeking) without loading whole files into memory.
CREATE TABLE IF NOT EXISTS media_chunks (
  media_id  text NOT NULL REFERENCES media (id) ON DELETE CASCADE,
  seq       integer NOT NULL,
  data      bytea NOT NULL,
  PRIMARY KEY (media_id, seq)
);

-- Uploads in progress. Big files arrive in several requests; their pieces wait
-- here until the last one is in, then move to media_chunks in one go.
CREATE TABLE IF NOT EXISTS upload_chunks (
  upload_id   uuid NOT NULL,
  seq         integer NOT NULL,
  data        bytea NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (upload_id, seq)
);

-- Media files are already compressed; store the pieces as-is.
DO $$
BEGIN
  IF (SELECT attstorage FROM pg_attribute WHERE attrelid = 'media_chunks'::regclass AND attname = 'data') <> 'e' THEN
    ALTER TABLE media_chunks ALTER COLUMN data SET STORAGE EXTERNAL;
  END IF;
  IF (SELECT attstorage FROM pg_attribute WHERE attrelid = 'upload_chunks'::regclass AND attname = 'data') <> 'e' THEN
    ALTER TABLE upload_chunks ALTER COLUMN data SET STORAGE EXTERNAL;
  END IF;
END
$$;
`;

/** Size of each stored piece of a media file (1 MiB). */
export const CHUNK_SIZE = 1024 * 1024;
