"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api";
import {
  clearAdminSessionCookie,
  getAdminToken,
  setAdminSessionCookie,
} from "./session";

export type LoginState = {
  error: string | null;
};

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  let token: string | null = null;
  let errorMessage: string | null = null;

  try {
    const res = await fetch(`${getApiBaseUrl()}/auth/login`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const msg = Array.isArray(body?.message)
        ? body?.message[0]
        : body?.message;
      errorMessage =
        msg ??
        (res.status >= 500
          ? `Authentication service is unavailable (HTTP ${res.status}). Check the backend API deployment.`
          : "Invalid email or password.");
    } else {
      const data = (await res.json()) as { token?: string };
      if (!data.token) {
        errorMessage = "Authentication failed. Please try again.";
      } else {
        token = data.token;
      }
    }
  } catch {
    errorMessage = "Cannot reach the authentication API. Please try again.";
  }

  if (errorMessage || !token) {
    return { error: errorMessage ?? "Invalid email or password." };
  }

  await setAdminSessionCookie(token);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const token = await getAdminToken();
  if (token) {
    try {
      await fetch(`${getApiBaseUrl()}/auth/logout`, {
        method: "POST",
        cache: "no-store",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Clear local cookie even if API is unreachable.
    }
  }
  await clearAdminSessionCookie();
  redirect("/admin/login");
}
