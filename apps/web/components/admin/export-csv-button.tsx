"use client";

import { Download } from "lucide-react";
import { cn } from "@repo/ui";

function escapeCsvCell(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ExportCsvButton({
  filename,
  headers,
  rows,
  disabled = false,
  className,
}: {
  filename: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
  disabled?: boolean;
  className?: string;
}) {
  function handleExport() {
    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={disabled || rows.length === 0}
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface-raised px-3.5 text-sm font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <Download className="size-4 text-ink-muted" aria-hidden />
      Export CSV
    </button>
  );
}
