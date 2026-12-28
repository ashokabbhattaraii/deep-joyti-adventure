import type { CSSProperties } from "react";

export type ImageFocus = {
  focusX: number;
  focusY: number;
  zoom: number;
};

export const DEFAULT_IMAGE_FOCUS: ImageFocus = {
  focusX: 50,
  focusY: 50,
  zoom: 1,
};

const NAMED_POSITIONS: Record<string, number> = {
  left: 0,
  top: 0,
  center: 50,
  right: 100,
  bottom: 100,
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function parseAxis(token: string | undefined, fallback: number): number {
  if (!token) return fallback;
  const lower = token.toLowerCase();
  if (lower in NAMED_POSITIONS) return NAMED_POSITIONS[lower]!;
  if (lower.endsWith("%")) {
    const num = Number.parseFloat(lower.slice(0, -1));
    if (Number.isFinite(num)) return Math.round(clamp(num, 0, 100));
  }
  const num = Number.parseFloat(lower);
  if (Number.isFinite(num)) return Math.round(clamp(num, 0, 100));
  return fallback;
}

/**
 * Parses a stored `photo.focus` string into numeric focal coordinates and zoom.
 * Backwards-compatible with CSS values like "center top", "50% 30%",
 * and supports zoom via "50% 30%|1.35".
 */
export function parsePhotoFocus(raw?: string | null): ImageFocus {
  if (!raw || !raw.trim()) return { ...DEFAULT_IMAGE_FOCUS };

  const [posPart, zoomPart] = raw.trim().split("|");
  const tokens = (posPart ?? "").trim().split(/\s+/).filter(Boolean);

  let focusX = 50;
  let focusY = 50;

  if (tokens.length === 1) {
    const single = tokens[0]!.toLowerCase();
    if (single === "top" || single === "bottom") {
      focusY = NAMED_POSITIONS[single]!;
    } else {
      focusX = parseAxis(tokens[0], 50);
    }
  } else if (tokens.length >= 2) {
    focusX = parseAxis(tokens[0], 50);
    focusY = parseAxis(tokens[1], 50);
  }

  const parsedZoom = zoomPart ? Number.parseFloat(zoomPart) : 1;
  const zoom = Number.isFinite(parsedZoom)
    ? Math.round(clamp(parsedZoom, 1, 3) * 100) / 100
    : 1;

  return { focusX, focusY, zoom };
}

/** Formats focal point + zoom into a compact CSS-friendly string for storage. */
export function formatPhotoFocus(focus: ImageFocus): string {
  const x = Math.round(clamp(focus.focusX, 0, 100));
  const y = Math.round(clamp(focus.focusY, 0, 100));
  const z = Math.round(clamp(focus.zoom, 1, 3) * 100) / 100;
  const base = `${x}% ${y}%`;
  return z > 1 ? `${base}|${z}` : base;
}

/** Produces inline styles for rendering a photo with focal point & zoom. */
export function getPhotoFocusStyle(raw?: string | null): CSSProperties {
  const { focusX, focusY, zoom } = parsePhotoFocus(raw);
  const style: CSSProperties = {
    objectPosition: `${focusX}% ${focusY}%`,
  };
  if (zoom > 1) {
    style.transform = `scale(${zoom})`;
    style.transformOrigin = `${focusX}% ${focusY}%`;
  }
  return style;
}

/** Safe helper to avoid Next/Image runtime errors when src has no blurDataURL. */
export function getImagePlaceholder(src: unknown): "blur" | "empty" {
  if (
    typeof src === "object" &&
    src !== null &&
    "blurDataURL" in src &&
    typeof (src as { blurDataURL?: unknown }).blurDataURL === "string" &&
    (src as { blurDataURL: string }).blurDataURL.length > 0
  ) {
    return "blur";
  }
  return "empty";
}
