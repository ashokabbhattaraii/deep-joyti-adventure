import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import { fontVariables } from "@/lib/fonts";
import { themeScript } from "@/lib/theme";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1b2125" },
  ],
};

/**
 * Pure root document shell shared by both public `(site)` and `admin` route groups.
 * Keep i18n, public navigation, and admin auth out of this file.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
