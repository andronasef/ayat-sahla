import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, getAdminKey, getSessionSecret, verifySession } from "./src/lib/auth/session-core";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "X-Robots-Tag": "noindex",
};

function withHeaders(res: NextResponse): NextResponse {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
}

/**
 * Guards the dashboard pages. Fails closed when ADMIN_KEY or APP_SECRET is missing.
 * /api/admin routes check the session themselves: answering an upload here, before its body
 * is read, can crash the Node dev server.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname !== "/admin" && !pathname.startsWith("/admin/")) return NextResponse.next();

  let secret: string | null = null;
  try {
    secret = getAdminKey() ? getSessionSecret() : null;
  } catch {
    secret = null;
  }
  if (!secret) {
    return withHeaders(
      new NextResponse("لوحة التحكم مقفولة: لازم ADMIN_KEY و APP_SECRET يتظبطوا على السيرفر.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }

  if (pathname === "/admin/login") return withHeaders(NextResponse.next());

  const authed = await verifySession(secret, req.cookies.get(ADMIN_COOKIE)?.value);
  if (authed) return withHeaders(NextResponse.next());

  const login = new URL("/admin/login", req.url);
  login.searchParams.set("next", pathname + (search || ""));
  return withHeaders(NextResponse.redirect(login, 307));
}
