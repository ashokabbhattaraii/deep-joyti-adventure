import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@repo/ui";
import { localizeDigits, formatNumber } from "@/lib/format";
import type { ItineraryDay } from "@/types/content";

const WIDTH = 1000;
const HEIGHT = 340;
const PADDING = { top: 56, right: 36, bottom: 44, left: 36 };

type Stop = ItineraryDay & { altitude: number };

export const altitudeStops = (days: ItineraryDay[]): Stop[] =>
  days.filter((day): day is Stop => day.altitude !== undefined);

type AltitudeProfileProps = { days: ItineraryDay[]; className?: string };

/** Mountain-shaped line chart: one point for every night of a trek. */
export function AltitudeProfile({ days, className }: AltitudeProfileProps) {
  const t = useTranslations("Tour");
  const common = useTranslations("Common");
  const locale = useLocale();
  const titleId = useId();
  const stops = altitudeStops(days);
  if (stops.length < 2) return null;

  const altitudes = stops.map(({ altitude }) => altitude);
  const min = Math.min(...altitudes);
  const max = Math.max(...altitudes);
  const highest = altitudes.indexOf(max);

  const innerWidth = WIDTH - PADDING.left - PADDING.right;
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const points = stops.map((stop, index) => ({
    ...stop,
    x: PADDING.left + (index / (stops.length - 1)) * innerWidth,
    y:
      PADDING.top +
      innerHeight -
      ((stop.altitude - min) / Math.max(max - min, 1)) * innerHeight * 0.92,
  }));

  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const floor = HEIGHT - PADDING.bottom;
  const area = `${PADDING.left},${floor} ${line} ${WIDTH - PADDING.right},${floor}`;

  return (
    <div className={cn("overflow-x-auto scroll-scene", className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby={titleId}
        className="block w-full min-w-[42rem]"
      >
        <title id={titleId}>
          {t("altitudeDescription", {
            min: formatNumber(min, locale),
            max: formatNumber(max, locale),
          })}
        </title>
        <polygon points={area} className="scene-wipe fill-primary/20" />
        <polyline
          points={line}
          pathLength={1}
          fill="none"
          strokeWidth={3}
          strokeLinejoin="round"
          className="scene-stroke stroke-primary"
        />
        <g className="scene-wipe">
          {points.map(({ day, title, altitude, x, y }, index) => (
            <g key={day}>
              <line
                x1={x}
                x2={x}
                y1={y}
                y2={floor}
                strokeDasharray="2 5"
                className="stroke-current opacity-30"
              />
              <circle
                cx={x}
                cy={y}
                r={index === highest ? 8 : 5}
                className="fill-primary"
              />
              <text
                x={x}
                y={y - 16}
                textAnchor="middle"
                className={cn(
                  "fill-current text-[15px]",
                  index === highest && "text-[19px] font-bold",
                )}
              >
                {index === highest
                  ? common("metres", { value: altitude })
                  : formatNumber(altitude, locale)}
                <title>{title}</title>
              </text>
              <text
                x={x}
                y={HEIGHT - 16}
                textAnchor="middle"
                className="fill-current text-[14px] opacity-75"
              >
                {localizeDigits(day, locale)}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
