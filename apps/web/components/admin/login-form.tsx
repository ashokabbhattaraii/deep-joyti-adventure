"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import { Button } from "@repo/ui";
import { loginAction, type LoginState } from "@/lib/auth/actions";

const initialState: LoginState = { error: null };

export function LoginForm({
  exampleEmail,
  examplePassword,
}: {
  exampleEmail?: string;
  examplePassword?: string;
}) {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fillExample() {
    if (exampleEmail) setEmail(exampleEmail);
    if (examplePassword) setPassword(examplePassword);
  }

  return (
    <div className="space-y-5">
      <form action={action} className="space-y-5" noValidate>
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            disabled={pending}
            placeholder="admin@deepjyoti.com"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={pending}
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
          disabled={pending}
          className="gap-2"
        >
          {!pending && <Lock className="size-4" aria-hidden />}
          {pending ? "Signing in…" : "Sign in to Admin"}
        </Button>
      </form>

      {exampleEmail && examplePassword && (
        <div className="rounded-control border border-dashed border-line-strong bg-surface-muted/60 p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-ink">
              <KeyRound className="size-3.5 text-primary" aria-hidden />
              Example login (development)
            </span>
            <button
              type="button"
              onClick={fillExample}
              className="cursor-pointer rounded border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-surface-raised"
            >
              Use credentials
            </button>
          </div>
          <dl className="mt-2.5 space-y-1 font-mono text-[11px] text-ink-muted">
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink">Email:</dt>
              <dd className="truncate">{exampleEmail}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-16 shrink-0 text-ink">Password:</dt>
              <dd>{examplePassword}</dd>
            </div>
          </dl>
          <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
            Change this password or remove the example user under{" "}
            <strong className="font-medium text-ink">Admin → Users</strong>{" "}
            before going live.
          </p>
        </div>
      )}
    </div>
  );
}
