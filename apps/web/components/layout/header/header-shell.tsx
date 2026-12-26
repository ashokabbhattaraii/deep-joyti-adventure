"use client";

import type { ReactNode } from "react";
import { useScrolled } from "@/hooks/use-scrolled";

/** Holds only the scroll state. Looks for each state are in styles/header.css. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const scrolled = useScrolled();

  return (
    <header
      data-scrolled={scrolled}
      className="site-header fixed inset-x-0 top-0 z-40"
    >
      {children}
    </header>
  );
}
