import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getApiBaseUrl } from "@/lib/api";

const SESSION_COOKIE = "dj_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

export type AdminRole = "admin" | "editor" | "viewer";

export type AdminSession = {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  token: string;
};

/** Reads the opaque session token from the HttpOnly cookie. */
export async function getAdminToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

/** Verifies the session token against the live NestJS API and PostgreSQL Session table. */
export async function getAdminSession(): Promise<AdminSession | null> {
  const token = await getAdminToken();
  if (!token) return null;

  try {
    const res = await fetch(`${getApiBaseUrl()}/auth/me`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      user?: {
        id: number;
        email: string;
        name: string;
        role: AdminRole;
        isActive: boolean;
        lastLoginAt: string | null;
      };
    };
    if (!data.user || !data.user.isActive) return null;
    return { ...data.user, token };
  } catch {
    return null;
  }
}

/** Server-side auth gate for protected admin layouts, pages, and actions. */
export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** Stores the opaque API session token in an HttpOnly cookie. */
export async function setAdminSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_MAX_AGE,
  });
}

/** Clears the admin session cookie. */
export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete({ name: SESSION_COOKIE, path: "/admin" });
}
