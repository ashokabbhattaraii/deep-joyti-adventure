import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";

const controlStyles =
  "w-full rounded-control border border-line-strong bg-surface-raised px-3.5 text-base text-ink transition-colors placeholder:text-ink-muted/70 hover:border-ink-muted focus-visible:border-focus focus-visible:outline-offset-0 aria-invalid:border-danger disabled:opacity-60";

type FieldProps = {
  /** Must match the id of the control inside. */
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Text shown beside the label of fields that may stay empty. */
  optionalLabel?: string;
  className?: string;
  children: ReactNode;
};

export function Field({
  id,
  label,
  hint,
  error,
  optionalLabel,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {optionalLabel && (
          <span className="ml-1.5 font-normal text-ink-muted">
            {optionalLabel}
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-12", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(controlStyles, "h-12 pr-8", className)} {...props} />
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlStyles, "min-h-32 py-3", className)}
      {...props}
    />
  );
}
