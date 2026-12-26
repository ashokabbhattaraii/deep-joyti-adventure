"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  checkLoginRateLimit,
  clearFailedLogins,
  isAdminConfigured,
  recordFailedLogin,
  verifyAdminCredentials,
} from "./credentials";
import { createAdminSession, destroyAdminSession } from "./session";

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
  if (!isAdminConfigured()) {
    return {
      error:
        "Admin authentication is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and ADMIN_SESSION_SECRET (32+ chars).",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  const { email, password } = parsed.data;
  const rateKey = email.toLowerCase();
  const rate = checkLoginRateLimit(rateKey);
  if (!rate.allowed) {
    return {
      error: `Too many failed attempts. Try again in ${rate.retryAfterMinutes} minute${rate.retryAfterMinutes === 1 ? "" : "s"}.`,
    };
  }

  if (!verifyAdminCredentials(email, password)) {
    recordFailedLogin(rateKey);
    return { error: "Invalid email or password." };
  }

  clearFailedLogins(rateKey);
  await createAdminSession(email.toLowerCase());
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}
