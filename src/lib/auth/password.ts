import "server-only";

import { createHash, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

/**
 * Hash format (produced by `npm run admin:hash`):
 *   scrypt:<N>:<r>:<p>:<salt base64url>:<hash base64url>
 * No "$" characters, so it is safe in .env files (Next.js expands $VARS).
 */

function scryptAsync(password: string, salt: Buffer, keylen: number, options: ScryptOptions) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keylen, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export async function verifyPasswordHash(password: string, stored: string): Promise<boolean> {
  const parts = stored.trim().split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltText, hashText] = parts;
  const N = Number(n);
  const expected = Buffer.from(hashText, "base64url");
  if (!Number.isInteger(N) || N < 1024 || N > 2 ** 20 || expected.length < 16) return false;
  const derived = await scryptAsync(password.normalize("NFKC"), Buffer.from(saltText, "base64url"), expected.length, {
    N,
    r: Number(r),
    p: Number(p),
    maxmem: 256 * 1024 * 1024,
  });
  return timingSafeEqual(derived, expected);
}

/** Constant-time string comparison (compares SHA-256 digests). */
export function safeEqual(a: string, b: string): boolean {
  const da = createHash("sha256").update(a).digest();
  const db = createHash("sha256").update(b).digest();
  return timingSafeEqual(da, db);
}

export type AuthConfig =
  | { ok: true; username: string; secret: string; verify: (password: string) => Promise<boolean>; fingerprint: string }
  | { ok: false; reason: string };

export function getAuthConfig(): AuthConfig {
  const secret = process.env.SESSION_SECRET ?? "";
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim() ?? "";
  const plain = process.env.ADMIN_PASSWORD ?? "";
  const username = (process.env.ADMIN_USERNAME ?? "admin").trim() || "admin";

  if (secret.length < 32) {
    return { ok: false, reason: "SESSION_SECRET is missing or shorter than 32 characters. See .env.example." };
  }
  if (hash) {
    if (!hash.startsWith("scrypt:")) return { ok: false, reason: "ADMIN_PASSWORD_HASH is not in the expected format. Generate it with `npm run admin:hash`." };
    return { ok: true, username, secret, verify: (pw) => verifyPasswordHash(pw, hash), fingerprint: hash };
  }
  if (plain) {
    if (plain.length < 10) return { ok: false, reason: "ADMIN_PASSWORD must be at least 10 characters." };
    return { ok: true, username, secret, verify: async (pw) => safeEqual(pw, plain), fingerprint: plain };
  }
  return { ok: false, reason: "No admin password configured. Set ADMIN_PASSWORD_HASH (recommended) in your environment." };
}
