"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Move, RotateCcw } from "lucide-react";
import { cn } from "@repo/ui";
import {
  DEFAULT_IMAGE_FOCUS,
  type ImageFocus,
} from "@/lib/photo-focus";

export type PositionFrame = {
  label: string;
  ratio: number;
};

const DEFAULT_FRAMES: PositionFrame[] = [
  { label: "Hero 16:9", ratio: 16 / 9 },
  { label: "Card 4:3", ratio: 4 / 3 },
  { label: "Square 1:1", ratio: 1 },
  { label: "Portrait 3:4", ratio: 3 / 4 },
];

const MAX_ZOOM = 3;
const MAX_FRAME_HEIGHT = 360;

const percent = (value: number) =>
  Math.round(Math.min(100, Math.max(0, value)));

/**
 * SkyPrint-style interactive image focal point & zoom editor.
 * Drag the photo directly to choose which area stays visible across frames.
 */
export function ImagePositionField({
  src,
  alt = "Photo preview",
  focus,
  frames = DEFAULT_FRAMES,
  onChange,
  overlay,
}: {
  src: string;
  alt?: string;
  focus: ImageFocus;
  frames?: PositionFrame[];
  onChange: (next: ImageFocus) => void;
  overlay?: ReactNode;
}) {
  const [frameLabel, setFrameLabel] = useState(frames[0]!.label);
  const [photoRatio, setPhotoRatio] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, focusX: 50, focusY: 50 });

  const frame =
    frames.find((option) => option.label === frameLabel) ?? frames[0]!;
  const current: ImageFocus = {
    focusX: focus.focusX ?? 50,
    focusY: focus.focusY ?? 50,
    zoom: focus.zoom ?? 1,
  };
  const moved =
    current.focusX !== 50 || current.focusY !== 50 || current.zoom !== 1;

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      focusX: current.focusX,
      focusY: current.focusY,
    };
    setDragging(true);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || !photoRatio) return;
    const { clientWidth, clientHeight } = event.currentTarget;
    const width =
      Math.max(clientWidth, clientHeight * photoRatio) * current.zoom;
    const height =
      Math.max(clientHeight, clientWidth / photoRatio) * current.zoom;
    const start = dragStart.current;
    const along = (from: number, distance: number, hidden: number) =>
      hidden < 1 ? from : percent(from - (distance / hidden) * 100);
    onChange({
      ...current,
      focusX: along(start.focusX, event.clientX - start.x, width - clientWidth),
      focusY: along(
        start.focusY,
        event.clientY - start.y,
        height - clientHeight,
      ),
    });
  }

  const canMoveX =
    current.zoom > 1 || (photoRatio ?? 0) > frame.ratio * 1.01;
  const canMoveY =
    current.zoom > 1 || (photoRatio ?? Infinity) < frame.ratio * 0.99;

  const hint =
    canMoveX && canMoveY
      ? "Drag the photo to reposition it."
      : canMoveX
        ? "Drag left or right. Zoom in to move up and down too."
        : canMoveY
          ? "Drag up or down. Zoom in to move sideways too."
          : "This photo fits the frame. Zoom in to pan and crop.";

  const imageStyle = {
    objectPosition: `${current.focusX}% ${current.focusY}%`,
    ...(current.zoom > 1
      ? {
          transform: `scale(${current.zoom})`,
          transformOrigin: `${current.focusX}% ${current.focusY}%`,
        }
      : {}),
  };

  return (
    <div className="space-y-4">
      <div
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        style={{
          aspectRatio: frame.ratio,
          width: `min(100%, ${Math.round(MAX_FRAME_HEIGHT * frame.ratio)}px)`,
        }}
        className={cn(
          "relative isolate mx-auto touch-none overflow-hidden rounded-panel border border-line bg-surface-muted select-none",
          canMoveX || canMoveY ? "cursor-grab" : "cursor-default",
          dragging && "cursor-grabbing ring-2 ring-primary/40",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={imageStyle}
          onLoad={(event) => {
            const { naturalWidth, naturalHeight } = event.currentTarget;
            if (naturalHeight) setPhotoRatio(naturalWidth / naturalHeight);
          }}
          className="size-full object-cover transition-[transform] duration-75"
        />
        {overlay && (
          <div className="pointer-events-none absolute inset-0">{overlay}</div>
        )}
        {dragging && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_33.2%,rgba(255,255,255,0.65)_33.2%_33.6%,transparent_33.6%_66.4%,rgba(255,255,255,0.65)_66.4%_66.8%,transparent_66.8%),linear-gradient(to_bottom,transparent_33.2%,rgba(255,255,255,0.65)_33.2%_33.6%,transparent_33.6%_66.4%,rgba(255,255,255,0.65)_66.4%_66.8%,transparent_66.8%)]"
          />
        )}
      </div>

      <p className="flex items-center gap-2 text-xs text-ink-muted">
        <Move className="size-3.5 shrink-0 text-primary-ink" aria-hidden />
        {hint}
      </p>

      {frames.length > 1 && (
        <div
          role="group"
          aria-label="Preview aspect ratios"
          className="flex flex-wrap items-end gap-3"
        >
          {frames.map((option) => {
            const selected = option.label === frame.label;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setFrameLabel(option.label)}
                className="group flex cursor-pointer flex-col items-center gap-1.5"
              >
                <span
                  style={{ aspectRatio: option.ratio }}
                  className={cn(
                    "relative block h-14 overflow-hidden rounded-control bg-surface-muted ring-2 ring-offset-2 ring-offset-surface-raised transition-shadow",
                    selected
                      ? "ring-primary"
                      : "ring-transparent group-hover:ring-line-strong",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    style={imageStyle}
                    className="size-full object-cover"
                  />
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    selected ? "text-primary-ink" : "text-ink-muted",
                  )}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <PositionSlider
          label="Left / Right"
          value={current.focusX}
          onChange={(focusX) => onChange({ ...current, focusX })}
        />
        <PositionSlider
          label="Top / Bottom"
          value={current.focusY}
          onChange={(focusY) => onChange({ ...current, focusY })}
        />
        <PositionSlider
          label="Zoom"
          min={1}
          max={MAX_ZOOM}
          step={0.05}
          unit="×"
          value={current.zoom}
          onChange={(zoom) => onChange({ ...current, zoom })}
        />
      </div>

      <button
        type="button"
        disabled={!moved}
        onClick={() => onChange({ ...DEFAULT_IMAGE_FOCUS })}
        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted disabled:pointer-events-none disabled:opacity-50"
      >
        <RotateCcw className="size-3.5" aria-hidden />
        Centre photo
      </button>
    </div>
  );
}

function PositionSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  return (
    <label className="block text-xs font-medium text-ink">
      <span className="flex justify-between gap-2">
        {label}
        <span className="text-ink-muted tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1.5 h-6 w-full cursor-pointer accent-primary"
      />
    </label>
  );
}
