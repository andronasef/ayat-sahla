import { hit, isLimited } from "../rate-limit";

export const ADMIN_COOKIE = "ayat_admin";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const DEV_SECRET = "dev-secret-change-in-production-min-32-chars";

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const byte of bytes) s += String.fromCharCode(byte);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(str: string): Uint8Array<ArrayBuffer> | null {
  try {
    let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

async function hmacKey(secret: string, usage: "sign" | "verify") {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    usage,
  ]);
}

/** Token = "<expiresAtMs>.<HMAC of expiresAtMs>". */
export async function signSession(secret: string, now = Date.now()): Promise<string> {
  const expires = String(now + SESSION_TTL_MS);
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret, "sign"), new TextEncoder().encode(expires));
  return `${expires}.${b64url(new Uint8Array(sig))}`;
}

export async function verifySession(secret: string, token: string | undefined, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const [expires, sig, extra] = token.split(".");
  if (!expires || !sig || extra !== undefined) return false;
  if (!(Number(expires) > now)) return false;
  const sigBytes = fromB64url(sig);
  if (!sigBytes) return false;
  try {
    return await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret, "verify"),
      sigBytes,
      new TextEncoder().encode(expires)
    );
  } catch {
    return false;
  }
}

/** APP_SECRET; production refuses to run with a missing or short one. */
export function getSessionSecret(env: Record<string, string | undefined> = process.env): string {
  const secret = env.APP_SECRET;
  if (env.NODE_ENV === "production") {
    if (!secret || secret === DEV_SECRET || secret.length < 32) {
      throw new Error("Production needs APP_SECRET of at least 32 characters.");
    }
    return secret;
  }
  return secret || DEV_SECRET;
}

export function getAdminKey(env: Record<string, string | undefined> = process.env): string | null {
  return env.ADMIN_KEY?.trim() || null;
}

async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(da);
  const y = new Uint8Array(db);
  let diff = a.length ^ b.length;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const FAIL_LIMITS = {
  ip: { maxRequests: 5, windowMs: 60_000 },
  global: { maxRequests: 30, windowMs: 60_000 },
};

/** Constant-time password check; only failures count toward the lockout. */
export async function checkPassword(
  submitted: string,
  adminKey: string,
  ip: string
): Promise<"ok" | "invalid" | "rate_limited"> {
  if (isLimited("login-fail:" + ip, FAIL_LIMITS.ip) || isLimited("login-fail:*", FAIL_LIMITS.global)) {
    return "rate_limited";
  }
  if (await safeEqual(submitted, adminKey)) return "ok";
  hit("login-fail:" + ip, FAIL_LIMITS.ip);
  hit("login-fail:*", FAIL_LIMITS.global);
  return "invalid";
}

/** Only allow redirects back into the dashboard. */
export function sanitizeNext(next: string | null | undefined): string {
  if (!next || /[\x00-\x1F\x7F\\]/.test(next) || next.startsWith("//")) return "/admin";
  if (next === "/admin" || next.startsWith("/admin/") || next.startsWith("/admin?")) return next;
  return "/admin";
}
