"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Building2,
  ChevronRight,
  Compass,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { cn, IconButton } from "@repo/ui";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { CommandPalette } from "@/components/admin/command-palette";
import { ConfirmProvider } from "@/components/admin/confirm-dialog";
import { logoutAction } from "@/lib/auth/actions";
import type { AdminNavCounts, AdminSearchItem } from "@/lib/admin/data";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  countKey?: keyof AdminNavCounts;
  highlightZero?: boolean;
};

const navItems: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/admin/inquiries",
    label: "Inquiries",
    icon: Inbox,
    countKey: "openInquiries",
  },
  {
    href: "/admin/tours",
    label: "Tours & Treks",
    icon: Compass,
    countKey: "tours",
  },
  {
    href: "/admin/destinations",
    label: "Destinations",
    icon: MapPin,
    countKey: "destinations",
  },
  {
    href: "/admin/fleet",
    label: "Fleet & Hotels",
    icon: Building2,
    countKey: "fleet",
  },
  {
    href: "/admin/activities",
    label: "Activities",
    icon: Activity,
    countKey: "activities",
  },
  {
    href: "/admin/gallery",
    label: "Gallery",
    icon: Images,
    countKey: "gallery",
  },
  {
    href: "/admin/reviews",
    label: "Reviews",
    icon: MessageSquareQuote,
    countKey: "reviews",
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: Users,
    countKey: "users",
  },
];

function SignOutButton({ collapsed }: { collapsed?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      title={collapsed ? "Sign out" : undefined}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:opacity-60",
        collapsed && "justify-center px-0",
      )}
    >
      {pending ? (
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
      ) : (
        <LogOut className="size-4 shrink-0" aria-hidden />
      )}
      {!collapsed && <span>{pending ? "Signing out…" : "Sign out"}</span>}
    </button>
  );
}

type AdminShellProps = {
  email: string;
  counts: AdminNavCounts;
  searchItems: AdminSearchItem[];
  children: ReactNode;
};

export function AdminShell({
  email,
  counts,
  searchItems,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Persist sidebar collapse preference safely on client.
  useEffect(() => {
    try {
      if (localStorage.getItem("admin_sidebar_collapsed") === "1") {
        setCollapsed(true);
      }
    } catch {
      // Storage unavailable
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // Storage unavailable
      }
      return next;
    });
  }

  // Close mobile drawer on route change.
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Global keyboard shortcut: Cmd/Ctrl + K opens quick search.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (event.key === "Escape" && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  // Lock background scroll while mobile drawer is open.
  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const currentNav =
    navItems.find((item) => isActive(item.href, item.exact)) ?? navItems[0]!;

  function renderSidebar(isMobile = false) {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-surface-raised">
        <div
          className={cn(
            "flex h-16 items-center border-b border-line",
            isCollapsed ? "justify-center px-2" : "justify-between px-4",
          )}
        >
          <Link
            href="/admin"
            title={isCollapsed ? "Deep Jyoti Admin" : undefined}
            className="flex min-w-0 items-center gap-2.5 font-semibold"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-control bg-primary text-on-primary shadow-xs">
              <ShieldCheck className="size-4" aria-hidden />
            </span>
            {!isCollapsed && (
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-sm font-semibold text-ink">
                  Deep Jyoti
                </span>
                <span className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                  Admin Console
                </span>
              </span>
            )}
          </Link>
          {isMobile && (
            <IconButton
              label="Close navigation"
              onClick={() => setSidebarOpen(false)}
              className="size-9"
            >
              <X className="size-4" aria-hidden />
            </IconButton>
          )}
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {!isCollapsed && (
            <p className="px-3 pb-1.5 text-[11px] font-medium tracking-wide text-ink-muted uppercase">
              Menu
            </p>
          )}
          {navItems.map(({ href, label, icon: Icon, exact, countKey }) => {
            const active = isActive(href, exact);
            const count = countKey ? counts[countKey] : undefined;
            const showCount = count !== undefined && (count > 0 || countKey !== "openInquiries");
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                title={isCollapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center rounded-control py-2.5 text-sm font-medium transition-colors",
                  isCollapsed
                    ? "justify-center px-0"
                    : "justify-between gap-2 px-3",
                  active
                    ? "bg-primary text-on-primary shadow-xs"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {!isCollapsed && <span className="truncate">{label}</span>}
                </span>
                {!isCollapsed && showCount && (
                  <span
                    className={cn(
                      "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                      active
                        ? "bg-on-primary/15 text-on-primary"
                        : countKey === "openInquiries" && count > 0
                          ? "bg-accent-soft text-accent-ink"
                          : "bg-surface-muted text-ink-muted",
                    )}
                  >
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-line p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title={isCollapsed ? "View Public Site" : undefined}
            className={cn(
              "flex items-center rounded-control px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink",
              isCollapsed ? "justify-center px-0" : "justify-between",
            )}
          >
            {isCollapsed ? (
              <ExternalLink className="size-4" aria-hidden />
            ) : (
              <>
                <span>View Public Site</span>
                <ExternalLink className="size-3.5" aria-hidden />
              </>
            )}
          </Link>

          {!isCollapsed && (
            <div className="rounded-control border border-line bg-surface-muted/60 px-3 py-2">
              <p className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
                Signed in
              </p>
              <p
                className="mt-0.5 truncate text-xs font-medium text-ink"
                title={email}
              >
                {email}
              </p>
            </div>
          )}

          <form action={logoutAction}>
            <SignOutButton collapsed={isCollapsed} />
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-dvh bg-surface text-ink transition-[grid-template-columns] duration-200",
        collapsed
          ? "lg:grid lg:grid-cols-[4.5rem_minmax(0,1fr)]"
          : "lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]",
      )}
    >
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-line lg:sticky lg:top-0 lg:block lg:h-dvh">
        {renderSidebar(false)}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-line shadow-2xl">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-surface-raised/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <IconButton
              label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="size-10 border border-line bg-surface lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </IconButton>
            <IconButton
              label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
              className="hidden size-10 border border-line bg-surface text-ink-muted hover:text-ink lg:inline-grid"
            >
              {collapsed ? (
                <PanelLeftOpen className="size-4" aria-hidden />
              ) : (
                <PanelLeftClose className="size-4" aria-hidden />
              )}
            </IconButton>

            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              <Link
                href="/admin"
                className="hidden text-ink-muted transition-colors hover:text-ink sm:inline"
              >
                Admin
              </Link>
              <ChevronRight
                className="hidden size-3.5 shrink-0 text-ink-muted sm:inline"
                aria-hidden
              />
              <span className="truncate font-medium text-ink">
                {currentNav.label}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Quick search"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 text-sm text-ink-muted transition-colors hover:border-line-strong hover:bg-surface-muted hover:text-ink sm:min-w-48 sm:justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="size-4 shrink-0" aria-hidden />
                <span className="hidden sm:inline">Quick search…</span>
              </span>
              <kbd className="hidden rounded border border-line bg-surface-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-ink-muted sm:inline-block">
                ⌘K
              </kbd>
            </button>

            <span className="hidden items-center gap-1.5 rounded-full border border-success/25 bg-success-soft px-2.5 py-1 text-xs font-medium text-success xl:inline-flex">
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden
              />
              Protected
            </span>

            <AdminThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          <ConfirmProvider>{children}</ConfirmProvider>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={searchItems}
      />
    </div>
  );
}
