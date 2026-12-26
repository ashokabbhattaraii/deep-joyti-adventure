import type { ReactNode } from "react";

/** Remounts on every navigation, so each page fades in. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
