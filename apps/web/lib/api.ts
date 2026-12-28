import "server-only";
import { cookies } from "next/headers";
import type { StaticImageData } from "next/image";
import { photos as localPhotos, type PhotoKey } from "@/content/photos";
import type { Localized, PhotoRecord } from "@/types/content";

export type ApiPhoto = {
  key: string;
  url: string | null;
  alt: Localized;
  credit: { author: string; license: string; url: string };
  focus?: string;
};

const REQUEST_TIMEOUT_MS = 4000;

/**
 * Returns true when an API URL is explicitly configured, or during local dev
 * where `http://localhost:4000` is expected to run alongside Next.js.
 */
export function isApiConfigured(): boolean {
  const configured = Boolean(
    process.env.API_URL?.trim() || process.env.NEXT_PUBLIC_API_URL?.trim(),
  );
  return configured || process.env.NODE_ENV !== "production";
}

export function getApiBaseUrl(): string {
  return (
    process.env.API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://localhost:4000"
  ).replace(/\/$/, "");
}

async function getAdminHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  const apiKey = process.env.ADMIN_API_KEY;
  if (apiKey) headers["x-admin-api-key"] = apiKey;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("dj_admin_session")?.value;
    if (token) headers["Authorization"] = `Bearer ${token}`;
  } catch {
    // Called outside a request context.
  }

  return headers;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { admin?: boolean } = {},
): Promise<T> {
  const { admin = false, headers, signal, ...rest } = options;
  const adminHeaders = admin ? await getAdminHeaders() : {};
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    cache: "no-store",
    signal: signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      ...adminHeaders,
      ...headers,
    },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const detail = Array.isArray(body?.message)
      ? body?.message[0]
      : body?.message;
    throw new Error(
      detail ?? `API ${rest.method ?? "GET"} ${path} failed: ${res.status}`,
    );
  }
  return (await res.json()) as T;
}

export async function apiFetchOrNull<T>(
  path: string,
  options: RequestInit & { admin?: boolean } = {},
): Promise<T | null> {
  const { admin = false, headers, signal, ...rest } = options;
  const adminHeaders = admin ? await getAdminHeaders() : {};
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...rest,
    cache: "no-store",
    signal: signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      ...adminHeaders,
      ...headers,
    },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`API ${rest.method ?? "GET"} ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

const FALLBACK_IMAGE: StaticImageData = localPhotos.everest.src;

/**
 * Resolves an API photo DTO into the PhotoRecord shape expected by Next/Image.
 * Remote URLs are used directly; seeded photos reuse bundled high-res assets.
 */
export function resolveApiPhoto(photo: ApiPhoto): PhotoRecord {
  const local =
    photo.key in localPhotos ? localPhotos[photo.key as PhotoKey] : undefined;

  const src: StaticImageData = photo.url
    ? { src: photo.url, width: 1920, height: 1280 }
    : (local?.src ?? FALLBACK_IMAGE);

  return {
    src,
    alt: photo.alt,
    credit: photo.credit,
    ...(photo.focus ? { focus: photo.focus } : {}),
  };
}
