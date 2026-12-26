"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@repo/ui";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin dashboard error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-panel border border-line bg-surface-raised p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-danger-soft text-danger">
          <AlertTriangle className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 font-display text-xl font-semibold text-ink">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          This admin view ran into an unexpected error. Try reloading the
          section or returning to the overview.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={reset} size="sm" className="gap-2">
            <RotateCcw className="size-4" aria-hidden />
            Try again
          </Button>
          <Link
            href="/admin"
            className="inline-flex min-h-10 items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
          >
            Back to overview
          </Link>
        </div>
      </div>
    </div>
  );
}
