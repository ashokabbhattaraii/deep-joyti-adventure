"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Compass,
  CornerDownLeft,
  Inbox,
  LayoutDashboard,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { cn } from "@repo/ui";
import type { AdminSearchItem } from "@/lib/admin/data";

const pageItems: AdminSearchItem[] = [
  {
    id: "page-overview",
    label: "Overview",
    subtitle: "Dashboard metrics and catalog summary",
    group: "Pages",
    href: "/admin",
  },
  {
    id: "page-inquiries",
    label: "Inquiries",
    subtitle: "Customer trip, vehicle, and hotel inquiries",
    group: "Pages",
    href: "/admin/inquiries",
  },
  {
    id: "page-tours",
    label: "Tours & Treks",
    subtitle: "Browse, filter, and inspect all packages",
    group: "Pages",
    href: "/admin/tours",
  },
  {
    id: "page-destinations",
    label: "Destinations",
    subtitle: "Published regions and linked tours",
    group: "Pages",
    href: "/admin/destinations",
  },
  {
    id: "page-fleet",
    label: "Fleet & Hotels",
    subtitle: "Rental vehicles and partner accommodations",
    group: "Pages",
    href: "/admin/fleet",
  },
];

function GroupIcon({ group }: { group: AdminSearchItem["group"] }) {
  switch (group) {
    case "Tours":
      return <Compass className="size-4 shrink-0" aria-hidden />;
    case "Destinations":
      return <MapPin className="size-4 shrink-0" aria-hidden />;
    case "Vehicles":
    case "Hotels":
      return <Building2 className="size-4 shrink-0" aria-hidden />;
    default:
      return <LayoutDashboard className="size-4 shrink-0" aria-hidden />;
  }
}

export function CommandPalette({
  open,
  onClose,
  items,
}: {
  open: boolean;
  onClose: () => void;
  items: AdminSearchItem[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo(() => [...pageItems, ...items], [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q),
      )
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.cancelAnimationFrame(id);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(Math.max(0, filtered.length - 1));
    }
  }, [activeIndex, filtered.length]);

  function selectItem(item: AdminSearchItem) {
    onClose();
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.href);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev + 1) % filtered.length,
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0
          ? 0
          : (prev - 1 + filtered.length) % filtered.length,
      );
      return;
    }
    if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      selectItem(filtered[activeIndex]);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onKeyDown={handleKeyDown}
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative flex w-full max-w-xl flex-col overflow-hidden rounded-panel border border-line bg-surface-raised shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to pages, tours, destinations, vehicles, hotels…"
            className="h-7 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
            aria-label="Search admin"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-ink-muted">
              <Inbox className="mx-auto mb-2 size-6 opacity-60" aria-hidden />
              No matches for “{query}”.
            </div>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, index) => {
                const active = index === activeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectItem(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-control px-3 py-2.5 text-left transition-colors",
                        active
                          ? "bg-accent-soft text-ink"
                          : "text-ink hover:bg-surface-muted",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-control",
                            active
                              ? "bg-primary text-on-primary"
                              : "bg-surface-muted text-ink-muted",
                          )}
                        >
                          <GroupIcon group={item.group} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.label}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted sm:inline-flex">
                          {item.group}
                        </span>
                        {active && (
                          <CornerDownLeft
                            className="size-3.5 text-primary-ink"
                            aria-hidden
                          />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface-muted/50 px-4 py-2 text-[11px] text-ink-muted">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
