"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../lib/cn";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
};

/** Native modal: focus trapping, Escape and the backdrop come from the browser. */
export function Dialog({
  open,
  onClose,
  label,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn("backdrop:bg-black/60", className)}
    >
      {open && children}
    </dialog>
  );
}
