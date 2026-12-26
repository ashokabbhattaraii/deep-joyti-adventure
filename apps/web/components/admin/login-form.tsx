"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@repo/ui";
import { loginAction, type LoginState } from "@/lib/auth/actions";

const initialState: LoginState = { error: null };

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-5" noValidate>
      {!configured && (
        <div
          role="alert"
          className="flex gap-3 rounded-control border border-accent-ink/30 bg-accent-soft p-3.5 text-sm text-ink"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-accent-ink" />
          <p>
            Admin credentials are not configured yet. Add{" "}
            <code className="font-mono text-xs">ADMIN_EMAIL</code>,{" "}
            <code className="font-mono text-xs">ADMIN_PASSWORD</code> (or{" "}
            <code className="font-mono text-xs">ADMIN_PASSWORD_HASH</code>), and{" "}
            <code className="font-mono text-xs">ADMIN_SESSION_SECRET</code>{" "}
            (32+ chars) to <code className="font-mono text-xs">.env.local</code>.
          </p>
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="flex gap-3 rounded-control border border-danger/30 bg-danger-soft p-3.5 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-sm font-medium text-ink"
        >
          Email address
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          disabled={!configured || pending}
          placeholder="admin@example.com"
          className="h-11 w-full rounded-control border border-line bg-surface px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-ink"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            disabled={!configured || pending}
            placeholder="Enter password"
            className="h-11 w-full rounded-control border border-line bg-surface pr-11 pl-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-ink-muted transition-colors hover:text-ink"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        block
        loading={pending}
        disabled={!configured || pending}
        className="gap-2"
      >
        {!pending && <Lock className="size-4" aria-hidden />}
        {pending ? "Signing in…" : "Sign in to Admin"}
      </Button>
    </form>
  );
}
