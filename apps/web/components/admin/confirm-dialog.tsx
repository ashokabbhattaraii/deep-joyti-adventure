"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, Loader2, Trash2, X } from "lucide-react";
import { Button, cn } from "@repo/ui";

export type ConfirmTone = "danger" | "warning" | "primary";

export type ConfirmOptions = {
  title: string;
  description?: ReactNode;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  /** Optional text the user must type exactly to unlock confirmation. */
  requireText?: string;
  requireTextLabel?: string;
};

export type ConfirmDialogProps = ConfirmOptions & {
  open: boolean;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
};

const TONE_STYLES: Record<
  ConfirmTone,
  {
    iconWrap: string;
    icon: typeof Trash2;
    confirmBtn: string;
    defaultLabel: string;
  }
> = {
  danger: {
    iconWrap: "bg-danger-soft text-danger border-danger/25",
    icon: Trash2,
    confirmBtn:
      "bg-danger text-white hover:opacity-90 focus-visible:ring-danger/40",
    defaultLabel: "Delete",
  },
  warning: {
    iconWrap: "bg-accent-soft text-primary-ink border-primary/25",
    icon: AlertTriangle,
    confirmBtn:
      "bg-primary text-on-primary hover:bg-primary-hover focus-visible:ring-primary/40",
    defaultLabel: "Proceed",
  },
  primary: {
    iconWrap: "bg-accent-soft text-primary-ink border-primary/25",
    icon: Info,
    confirmBtn:
      "bg-primary text-on-primary hover:bg-primary-hover focus-visible:ring-primary/40",
    defaultLabel: "Confirm",
  },
};

export function ConfirmDialog({
  open,
  title,
  description,
  itemName,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  requireText,
  requireTextLabel,
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const [mounted, setMounted] = useState(false);
  const [typed, setTyped] = useState("");
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setTyped("");
      return;
    }
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      if (requireText) inputRef.current?.focus();
      else if (tone === "danger") cancelRef.current?.focus();
      else confirmRef.current?.focus();
    });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      prevFocusRef.current?.focus?.();
    };
  }, [open, tone, requireText, loading, onClose]);

  if (!mounted || !open) return null;

  const style = TONE_STYLES[tone];
  const Icon = style.icon;
  const matchOk = !requireText || typed.trim() === requireText;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description || itemName ? descId : undefined}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close confirmation dialog"
        disabled={loading}
        onClick={() => {
          if (!loading) onClose();
        }}
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px] transition-opacity"
      />

      {/* Dialog panel */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-panel border border-line bg-surface-raised shadow-2xl">
        <div className="flex items-start gap-4 p-5 sm:p-6">
          <div
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-full border",
              style.iconWrap,
            )}
            aria-hidden
          >
            <Icon className="size-5" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h2
                id={titleId}
                className="font-display text-base font-semibold leading-snug text-ink sm:text-lg"
              >
                {title}
              </h2>
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close"
                className="-mt-1 -mr-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-control text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-40"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            {(description || itemName) && (
              <div id={descId} className="space-y-2.5 text-sm text-ink-muted">
                {description && <p className="leading-relaxed">{description}</p>}
                {itemName && (
                  <p className="inline-flex max-w-full items-center rounded-control border border-line bg-surface px-2.5 py-1 font-medium text-ink">
                    <span className="truncate">{itemName}</span>
                  </p>
                )}
              </div>
            )}

            {requireText && (
              <label className="block space-y-1.5 pt-2 text-xs font-medium text-ink-muted">
                <span>
                  {requireTextLabel ?? (
                    <>
                      Type{" "}
                      <span className="font-mono font-semibold text-ink">
                        {requireText}
                      </span>{" "}
                      to confirm
                    </>
                  )}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={requireText}
                  autoComplete="off"
                  className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-surface-muted/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6">
          <Button
            ref={cancelRef}
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            type="button"
            size="sm"
            disabled={loading || !matchOk}
            onClick={() => {
              void onConfirm();
            }}
            className={cn(
              "w-full gap-1.5 sm:w-auto",
              style.confirmBtn,
            )}
          >
            {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
            {confirmLabel ?? style.defaultLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const settle = useCallback((value: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setState(null);
    resolve?.(value);
  }, []);

  const confirm = useCallback<ConfirmFn>((options) => {
    // Cancel any previous pending dialog cleanly before opening a new one.
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }
    setState(options);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (resolverRef.current) {
        resolverRef.current(false);
        resolverRef.current = null;
      }
    };
  }, []);

  const value = useMemo(() => confirm, [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={state !== null}
        title={state?.title ?? ""}
        description={state?.description}
        itemName={state?.itemName}
        confirmLabel={state?.confirmLabel}
        cancelLabel={state?.cancelLabel}
        tone={state?.tone}
        requireText={state?.requireText}
        requireTextLabel={state?.requireTextLabel}
        onClose={() => settle(false)}
        onConfirm={() => settle(true)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used inside ConfirmProvider.");
  }
  return ctx;
}
