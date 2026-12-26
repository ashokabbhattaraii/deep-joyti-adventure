import type { ComponentProps } from "react";
import { site } from "@/content/site";
import { Wheel } from "./wheel";

const seats = [38, 60, 82, 104, 126, 148, 170, 192, 214];

/** The tourist coach, seen from the driver's side. 10 units are 1 `--u`. */
export function Coach(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 300 98" aria-hidden {...props}>
      <defs>
        <clipPath id="coach-body">
          <path d="M8 24Q8 9 24 9H256Q276 9 282 25L293 56Q296 64 296 72V80Q296 86 290 86H14Q8 86 8 80Z" />
        </clipPath>
        <clipPath id="coach-glass">
          <path d="M16 23Q16 17 22 17H233V47H22Q16 47 16 41ZM237 17H257Q269 17 273 28L281 50Q282 53 279 53H247Q237 53 237 43Z" />
        </clipPath>
        <linearGradient id="coach-beam" x1="0" x2="1">
          <stop stopColor="var(--brand-amber)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--brand-amber)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="152" cy="97" rx="142" ry="3" fill="#000" opacity=".28" />
      <path
        d="M292 66L470 44V104L292 75Z"
        fill="url(#coach-beam)"
        className="not-dark:hidden"
      />

      {/* Air conditioning and roof hatch */}
      <path d="M96 9Q97 3 103 3H163Q169 3 170 9Z" fill="#dfe4e7" />
      <path d="M200 9Q200 6 204 6H222Q226 6 226 9Z" fill="#c3ccd1" />

      <g clipPath="url(#coach-body)">
        <rect width="300" height="98" fill="#fff" />
        <path
          d="M0 66C60 66 96 52 156 53S250 62 300 58V98H0Z"
          fill="var(--brand-flame)"
        />
        <path
          d="M0 66C60 66 96 52 156 53S250 62 300 58V62C250 67 212 58 156 58S60 72 0 72Z"
          fill="var(--brand-amber)"
        />
        <rect y="79" width="300" height="10" fill="var(--brand-charcoal)" />
        <rect y="9" width="300" height="3" fill="#000" opacity=".06" />
      </g>

      <g clipPath="url(#coach-glass)">
        <rect width="300" height="60" fill="#1f282d" />
        <rect
          width="300"
          height="60"
          fill="var(--brand-amber)"
          className="opacity-0 dark:opacity-25"
        />
        {seats.map((x) => (
          <g key={x}>
            <circle cx={x} cy="35" r="4.6" fill="#54636b" />
            <path
              d={`M${x - 8} 50Q${x - 8} 40 ${x} 40T${x + 8} 50Z`}
              fill="#45535a"
            />
          </g>
        ))}
        {/* The driver and the steering wheel */}
        <circle cx="253" cy="33" r="5" fill="#6b7a82" />
        <path d="M243 54Q243 39 253 39T262 54Z" fill="#54636b" />
        <path d="M268 40L262 51" stroke="#8b989f" strokeWidth="2" />
        {/* Sky reflected in the glass */}
        <path d="M40 10H66L40 56H14Z" fill="#fff" opacity=".1" />
        <path d="M150 10H190L164 56H124Z" fill="#fff" opacity=".08" />
        <path d="M250 10H262L240 56H228Z" fill="#fff" opacity=".12" />
      </g>
      {[49, 82, 115, 148, 181, 214].map((x) => (
        <path key={x} d={`M${x + 10} 17V47`} stroke="#0e1316" />
      ))}

      {/* Luggage hold, fuel flap and lettering */}
      <path
        d="M92 64V78M124 64V78M156 64V78M188 64V78M92 64H188"
        fill="none"
        stroke="var(--brand-ember)"
        strokeOpacity=".5"
      />
      <text
        x="24"
        y="60"
        fontSize="10"
        fontWeight="600"
        fill="var(--brand-charcoal)"
        className="font-display"
      >
        {site.shortName}
      </text>

      {/* Lamps and mirror */}
      <path d="M283 63Q292 62 294 68L295 73Q287 74 281 70Z" fill="#fff4d8" />
      <rect x="8" y="58" width="3.5" height="12" rx="1" fill="#c4291c" />
      <path
        d="M278 21Q290 17 292 26V36"
        fill="none"
        stroke="var(--brand-charcoal)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="289" y="30" width="6" height="13" rx="2.4" fill="#2a3136" />

      <path d="M48 86A18 18 0 0 1 84 86Z" fill="#14181b" />
      <path d="M208 86A18 18 0 0 1 244 86Z" fill="#14181b" />
      <Wheel cx={66} cy={84} r={14} className="journey-coach-wheel" />
      <Wheel cx={226} cy={84} r={14} className="journey-coach-wheel" />
    </svg>
  );
}
