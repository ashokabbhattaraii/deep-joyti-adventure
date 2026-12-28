import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getApiBaseUrl } from "@/lib/api";
import { getAdminSession } from "@/lib/auth/session";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_FOLDERS = new Set([
  "gallery",
  "tours",
  "destinations",
  "vehicles",
  "hotels",
  "activities",
  "general",
]);

/**
 * Authenticated, same-origin proxy for admin image uploads.
 * Never exposes ADMIN_API_KEY to the browser.
 */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return NextResponse.json(
          { error: "Cross-origin upload rejected." },
          { status: 403 },
        );
      }
    } catch {
      return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
    }
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 },
    );
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json(
      { error: "Invalid multipart upload payload." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Please choose an image file to upload." },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds the 10 MB limit." },
      { status: 413 },
    );
  }

  const rawFolder = req.nextUrl.searchParams.get("folder") ?? "general";
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "general";

  const upstreamForm = new FormData();
  upstreamForm.append("file", file, file.name);

  const headers: Record<string, string> = {};
  if (process.env.ADMIN_API_KEY) {
    headers["x-admin-api-key"] = process.env.ADMIN_API_KEY;
  }
  const cookieStore = await cookies();
  const token = cookieStore.get("dj_admin_session")?.value;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(
      `${getApiBaseUrl()}/media/upload?folder=${encodeURIComponent(folder)}`,
      {
        method: "POST",
        headers,
        body: upstreamForm,
      },
    );

    const payload = (await res.json().catch(() => null)) as {
      message?: string | string[];
      url?: string;
      path?: string;
      mimeType?: string;
      sizeBytes?: number;
    } | null;

    if (!res.ok) {
      const msg = Array.isArray(payload?.message)
        ? payload.message[0]
        : payload?.message;
      return NextResponse.json(
        { error: msg ?? "Upload failed." },
        { status: res.status },
      );
    }

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "Could not reach the API upload service." },
      { status: 502 },
    );
  }
}
