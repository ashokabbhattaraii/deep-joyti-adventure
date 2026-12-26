import { Manrope, Noto_Sans_Devanagari, Playfair } from "next/font/google";

/** Optical sizing gives large headings finer detail than small ones. */
const display = Playfair({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-playfair",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  display: "swap",
  // Only the Nepali pages need it, so English pages do not preload it.
  preload: false,
});

export const fontVariables = [display, body, devanagari]
  .map((font) => font.variable)
  .join(" ");
