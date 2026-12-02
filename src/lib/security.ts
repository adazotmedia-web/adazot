import "server-only";

/**
 * Small in-memory fixed-window rate limiter. Good enough for a single Node
 * process; counters reset when the server restarts.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count++;
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  return { ok: bucket.count <= limit, retryAfterMs: bucket.resetAt - now };
}

export function peekRateLimit(key: string, limit: number): boolean {
  const bucket = buckets.get(key);
  return !bucket || bucket.resetAt <= Date.now() || bucket.count < limit;
}

export function clearRateLimit(key: string) {
  buckets.delete(key);
}

/**
 * Best-effort client IP. Only meaningful behind a proxy that sets
 * X-Forwarded-For (Nginx, Caddy, most hosts); otherwise all visitors share
 * one bucket, which is still safe — just stricter.
 */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "local";
}

/** CSRF guard for Route Handlers: the request must come from a page on this site. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
