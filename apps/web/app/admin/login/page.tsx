import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { getAdminSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const showExample = process.env.HIDE_EXAMPLE_AUTH !== "1";
  const exampleEmail = showExample
    ? (process.env.SEED_ADMIN_EMAIL ?? "admin@deepjyoti.com")
    : undefined;
  const examplePassword = showExample
    ? (process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345")
    : undefined;

  return (
    <div className="flex min-h-dvh flex-col justify-between px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to site
        </Link>
        <AdminThemeToggle />
      </div>

      <main className="mx-auto w-full max-w-md py-12">
        <div className="rounded-panel border border-line bg-surface-raised p-7 shadow-lg shadow-black/5 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-control bg-primary text-on-primary">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold">
                Admin Console
              </h1>
              <p className="text-sm text-ink-muted">
                Deep Jyoti Adventure — Authorized Access
              </p>
            </div>
          </div>

          <LoginForm
            exampleEmail={exampleEmail}
            examplePassword={examplePassword}
          />
        </div>

        <p className="mt-5 text-center text-xs text-ink-muted">
          Protected with database-backed HttpOnly sessions and scrypt password
          hashing.
        </p>
      </main>

      <p className="text-center text-xs text-ink-muted">
        Internal management portal · Not indexed by search engines
      </p>
    </div>
  );
}
