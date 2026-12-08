/** In-memory sliding-window limiter. Fine for one server process. */
interface Window {
  maxRequests: number;
  windowMs: number;
}

const history = new Map<string, number[]>();

function recent(key: string, windowMs: number, now: number): number[] {
  return (history.get(key) || []).filter((t) => t > now - windowMs);
}

function prune(now: number) {
  if (history.size < 5000) return;
  for (const [key, times] of history) {
    if (times.every((t) => t < now - 24 * 3_600_000)) history.delete(key);
  }
}

/** Records one hit for `key`; returns false when the key is already over its limit. */
export function hit(key: string, { maxRequests, windowMs }: Window): boolean {
  const now = Date.now();
  prune(now);
  const times = recent(key, windowMs, now);
  if (times.length >= maxRequests) {
    history.set(key, times);
    return false;
  }
  times.push(now);
  history.set(key, times);
  return true;
}

/** True if `key` is at its limit, without recording a hit. */
export function isLimited(key: string, { maxRequests, windowMs }: Window): boolean {
  return recent(key, windowMs, Date.now()).length >= maxRequests;
}

export function clearRateLimits(): void {
  history.clear();
}

/** Best-effort client IP from the reverse proxy's headers (Traefik in Dokploy sets X-Forwarded-For). */
export function getClientIp(headers: Headers, fallback = "unknown"): string {
  return (
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    fallback
  );
}
