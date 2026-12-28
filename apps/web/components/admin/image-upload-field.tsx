"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { cn } from "@repo/ui";

type UploadFolder =
  | "gallery"
  | "tours"
  | "destinations"
  | "vehicles"
  | "hotels"
  | "activities"
  | "general";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageUploadField({
  value,
  folder = "general",
  onChange,
  label = "Image",
}: {
  value: string;
  folder?: UploadFolder;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ sizeBytes: number; name: string } | null>(
    null,
  );
  const [urlMode, setUrlMode] = useState(false);

  async function uploadFile(file: File) {
    setError(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Upload a JPG, PNG, WebP, GIF, or AVIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 10 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(
        `/api/admin/upload?folder=${encodeURIComponent(folder)}`,
        {
          method: "POST",
          body: form,
        },
      );
      const data = (await res.json().catch(() => null)) as {
        url?: string;
        sizeBytes?: number;
        error?: string;
      } | null;

      if (!res.ok || !data?.url) {
        setError(data?.error ?? "Upload failed. Please try again.");
        return;
      }

      onChange(data.url);
      setMeta({
        sizeBytes: data.sizeBytes ?? file.size,
        name: file.name,
      });
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink">{label}</span>
        <button
          type="button"
          onClick={() => {
            setUrlMode((prev) => !prev);
            setError(null);
          }}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-primary-ink hover:underline"
        >
          <Link2 className="size-3.5" aria-hidden />
          {urlMode ? "Upload file instead" : "Paste URL instead"}
        </button>
      </div>

      {urlMode ? (
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setError(null);
            setMeta(null);
            onChange(e.target.value);
          }}
          placeholder="https://example.com/photo.jpg"
          className="h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !uploading) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={cn(
            "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-panel border-2 border-dashed p-5 text-center transition-colors",
            dragging
              ? "border-primary bg-accent-soft/60"
              : "border-line bg-surface hover:border-primary/60 hover:bg-surface-muted/60",
            uploading && "pointer-events-none opacity-80",
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadFile(file);
              e.target.value = "";
            }}
          />
          {uploading ? (
            <>
              <Loader2
                className="size-6 animate-spin text-primary-ink"
                aria-hidden
              />
              <p className="text-sm font-medium text-ink">Uploading image…</p>
            </>
          ) : (
            <>
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-primary-ink">
                <UploadCloud className="size-5" aria-hidden />
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-ink">
                  Drop an image here, or{" "}
                  <span className="text-primary-ink underline">browse</span>
                </p>
                <p className="text-xs text-ink-muted">
                  JPG, PNG, WebP, GIF, or AVIF · Max 10 MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      {value && (
        <div className="flex items-center justify-between gap-3 rounded-control border border-line bg-surface-muted/40 p-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Uploaded preview"
              className="size-12 shrink-0 rounded-control border border-line object-cover"
            />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-xs font-medium text-ink">
                {meta && (
                  <CheckCircle2
                    className="size-3.5 shrink-0 text-success"
                    aria-hidden
                  />
                )}
                <span className="truncate">{meta?.name ?? value}</span>
              </p>
              <p className="text-[11px] text-ink-muted">
                {meta
                  ? `Uploaded · ${formatBytes(meta.sizeBytes)}`
                  : "External image URL ready"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onChange("");
              setMeta(null);
            }}
            aria-label="Remove image"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-control border border-line text-danger transition-colors hover:bg-danger-soft"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
