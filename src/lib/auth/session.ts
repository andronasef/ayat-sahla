import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, SESSION_TTL_MS, getAdminKey, getSessionSecret, signSession, verifySession } from "./session-core";

export async function isAdmin(): Promise<boolean> {
  try {
    if (!getAdminKey()) return false;
    const token = (await cookies()).get(ADMIN_COOKIE)?.value;
    return await verifySession(getSessionSecret(), token);
  } catch {
    return false;
  }
}

/** For server actions and admin pages: bounce to the login page when not signed in. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function startSession(): Promise<void> {
  const token = await signSession(getSessionSecret());
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
}
