import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Checks whether all required admin auth env vars are configured.
 * Fails closed when missing so there is never a hardcoded fallback password.
 */
export function isAdminConfigured(): boolean {
  const email = process.env.ADMIN_EMAIL?.trim();
  const secret = process.env.ADMIN_SESSION_SECRET;
  const hasPassword = Boolean(
    process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD,
  );
  return Boolean(email && secret && secret.length >= 32 && hasPassword);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Verifies an admin password against ADMIN_PASSWORD_HASH (`salt:hexHash` from scrypt)
 * or falls back to constant-time comparison against ADMIN_PASSWORD.
 */
function verifyPassword(password: string): boolean {
  const storedHash = process.env.ADMIN_PASSWORD_HASH;
  if (storedHash) {
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;
    try {
      const derived = scryptSync(password, salt, 64);
      const expected = Buffer.from(keyHex, "hex");
      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  const plainPassword = process.env.ADMIN_PASSWORD;
  if (!plainPassword) return false;
  return safeEqualStrings(password, plainPassword);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  if (!isAdminConfigured()) return false;
  const expectedEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const emailMatch = safeEqualStrings(email.trim().toLowerCase(), expectedEmail);
  const passwordMatch = verifyPassword(password);
  return emailMatch && passwordMatch;
}

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

/** Simple per-email brute-force guard (15-minute window, max 5 failed attempts). */
export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterMinutes: number;
} {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterMinutes: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterMinutes = Math.max(1, Math.ceil((entry.resetAt - now) / 60_000));
    return { allowed: false, retryAfterMinutes };
  }
  return { allowed: true, retryAfterMinutes: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(key: string): void {
  attempts.delete(key);
}
