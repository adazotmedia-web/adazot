import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthConfig } from "./password";

/**
 * Stateless admin session: an HMAC-signed cookie (httpOnly, SameSite=Strict).
 * The signing key mixes SESSION_SECRET with the configured password, so
 * changing either one signs every existing session out.
 */

const SESSION_HOURS = 12;

function cookieSecure() {
  const flag = process.env.COOKIE_SECURE;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV === "production";
}

/** `__Host-` cookies are locked to this exact host and require HTTPS. */
function cookieName() {
  return cookieSecure() ? "__Host-adazot_admin" : "adazot_admin";
}

interface SessionPayload {
  u: string;
  iat: number;
  exp: number;
}

function signingKey(secret: string, fingerprint: string) {
  return createHash("sha256").update(`${secret}\u0000${fingerprint}`).digest();
}

function sign(payload: SessionPayload, key: Buffer) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", key).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token: string | undefined, key: Buffer): SessionPayload | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", key).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function createSession(username: string) {
  const config = getAuthConfig();
  if (!config.ok) throw new Error(config.reason);
  const now = Math.floor(Date.now() / 1000);
  const token = sign({ u: username, iat: now, exp: now + SESSION_HOURS * 3600 }, signingKey(config.secret, config.fingerprint));
  (await cookies()).set(cookieName(), token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function destroySession() {
  (await cookies()).delete(cookieName());
}

export async function getAdminSession(): Promise<{ username: string; expiresAt: Date } | null> {
  // Read the cookie first, unconditionally: it marks every admin route as
  // dynamic, so nothing auth-related is ever prerendered at build time.
  const token = (await cookies()).get(cookieName())?.value;
  const config = getAuthConfig();
  if (!config.ok || !token) return null;
  const payload = verify(token, signingKey(config.secret, config.fingerprint));
  if (!payload || payload.u !== config.username) return null;
  return { username: payload.u, expiresAt: new Date(payload.exp * 1000) };
}

/** Use at the top of every admin page and Server Action. Redirects to login if signed out. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
