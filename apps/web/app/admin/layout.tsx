import type { ReactNode } from "react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin Console", template: "%s | Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/** Completely isolated root for /admin routes (never inherits public SiteLayout). */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-surface text-ink">{children}</div>;
}
