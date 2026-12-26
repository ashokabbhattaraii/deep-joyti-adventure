"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { cn } from "@repo/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "./nav-items";

type NavDropdownProps = { label: string; links: NavLink[]; className: string };

/** Opens on hover or click. Escape, a click outside or a new page closes it. */
export function NavDropdown({ label, links, className }: NavDropdownProps) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const panelId = useId();
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <li
      ref={rootRef}
      className="relative"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) =>
        event.pointerType === "mouse" && setOpen(false)
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        data-current={links.some(({ href }) => href === pathname)}
        onClick={(event) => {
          // A mouse already opened it on hover. Only keyboard and touch toggle.
          const byMouse =
            (event.nativeEvent as PointerEvent).pointerType === "mouse";
          setOpen(byMouse ? true : !open);
        }}
        className={className}
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn(
            "size-4 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute top-full left-0 z-10 w-80 pt-2"
      >
        <ul className="animate-menu-in rounded-panel border border-line bg-surface-raised p-2 text-ink shadow-xl shadow-black/10">
          {links.map(({ key, href }) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={href === pathname ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="group block rounded-control px-3 py-2.5 transition-colors hover:bg-accent-soft aria-[current=page]:bg-surface-muted"
              >
                <span className="block font-semibold transition-transform duration-300 ease-out-soft group-hover:translate-x-1">
                  {t(key)}
                </span>
                <span className="block text-sm text-ink-muted">
                  {t(`${key}Hint`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
