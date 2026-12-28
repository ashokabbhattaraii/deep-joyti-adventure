import type { ComponentProps } from "react";
import { site } from "@/content/site";
import { Wheel } from "./wheel";

const seats = [36, 56, 76, 96, 116, 136, 156, 176, 196];
const pillars = [46, 76, 106, 136, 166, 196];

/**
 * Realistic tourist coach seen from the driver's side, with high-contrast
 * Deep Jyoti Adventure livery. Exact viewBox (300×98) and wheel centres
 * (66/226, 84, r=14) stay locked to `lib/journey.ts` road geometry.
 */
export function Coach(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 300 98" aria-hidden {...props}>
      <defs>
        <clipPath id="coach-body">
          <path d="M8 23Q8 9 24 9H256Q276 9 283 25L293.5 55Q296 63 296 71V80Q296 86 290 86H14Q8 86 8 80Z" />
        </clipPath>
        <clipPath id="coach-glass">
          <path d="M16 22Q16 16 22 16H216V46H22Q16 46 16 40ZM243 16H258Q270 16 274 28L282 49Q283 52 279 52H248Q243 52 243 46Z" />
        </clipPath>
        {/* Pearlescent white roof/body gradient */}
        <linearGradient id="coach-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="52%" stopColor="#f2f5f7" />
          <stop offset="100%" stopColor="#dce3e7" />
        </linearGradient>
        {/* Brand flame orange livery gradient */}
        <linearGradient id="coach-livery" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#d96b1f" />
          <stop offset="48%" stopColor="var(--brand-flame)" />
          <stop offset="100%" stopColor="#ff9e3d" />
        </linearGradient>
        {/* Tinted panoramic glass */}
        <linearGradient id="coach-tint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#121a20" />
          <stop offset="55%" stopColor="#1f2d36" />
          <stop offset="100%" stopColor="#151f26" />
        </linearGradient>
        {/* Soft rubber ground contact shadow */}
        <radialGradient id="coach-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0.45" />
          <stop offset="75%" stopColor="#000" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        {/* Headlight beam (dark mode) */}
        <linearGradient id="coach-beam" x1="0" x2="1">
          <stop stopColor="var(--brand-amber)" stopOpacity=".85" />
          <stop offset="100%" stopColor="var(--brand-amber)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx="152" cy="97" rx="146" ry="3.8" fill="url(#coach-shadow)" />

      {/* Headlight beam in dark mode */}
      <path
        d="M291 65L485 40V106L291 74Z"
        fill="url(#coach-beam)"
        className="not-dark:hidden"
      />

      {/* Aerodynamic roof AC pod with louver slats */}
      <path
        d="M84 9Q87 2 95 2H173Q181 2 184 9Z"
        fill="#e6ecef"
        stroke="#b5c0c6"
        strokeWidth="0.6"
      />
      {[96, 102, 108, 114, 152, 158, 164, 170].map((x) => (
        <rect key={x} x={x} y="4.2" width="3.5" height="2.6" rx="0.8" fill="#8b99a1" />
      ))}
      <rect x="122" y="4" width="22" height="3.2" rx="1" fill="#c7d1d6" />
      {/* Dual roof hatches & marker lamps */}
      <path d="M198 9Q198 5.5 203 5.5H222Q226 5.5 226 9Z" fill="#cfd8dc" />
      <path d="M40 9Q40 6 44 6H58Q62 6 62 9Z" fill="#cfd8dc" />
      <rect x="260" y="9" width="5" height="2.4" rx="1" fill="#ffaa2b" />
      <rect x="14" y="9" width="5" height="2.4" rx="1" fill="#e03a2d" />

      {/* Main coach body shell & livery */}
      <g clipPath="url(#coach-body)">
        <rect width="300" height="98" fill="url(#coach-shell)" />

        {/* Subtle roof shadow lip */}
        <rect y="9" width="300" height="3.5" fill="#000" opacity=".06" />

        {/* Vibrant curved Deep Jyoti livery wave */}
        <path
          d="M0 53C58 51 112 49 170 50S252 57 300 54V98H0Z"
          fill="url(#coach-livery)"
        />
        {/* Crisp white dynamic accent swoosh */}
        <path
          d="M0 51C62 49 116 47 172 48.5S252 55 300 52V55C252 58 214 51.5 172 51S62 52 0 54.5Z"
          fill="var(--brand-amber)"
        />
        {/* Lower aerodynamic dark skirt */}
        <path
          d="M0 78H298V90H0Z"
          fill="var(--brand-charcoal)"
        />
        {/* Safety reflector stripe along skirt */}
        <line
          x1="14"
          y1="81.5"
          x2="282"
          y2="81.5"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeDasharray="18 14"
        />

        {/* Deep Jyoti Adventure Branding Panel — bold, high-contrast, unmistakable */}
        <g>
          {/* Subtle rounded dark backing badge behind emblem + lettering */}
          <rect
            x="91"
            y="53.5"
            width="108"
            height="19"
            rx="4"
            fill="#1f272c"
            fillOpacity="0.92"
          />
          <rect
            x="91"
            y="53.5"
            width="108"
            height="19"
            rx="4"
            fill="none"
            stroke="var(--brand-amber)"
            strokeOpacity="0.7"
            strokeWidth="0.8"
          />
          {/* Minimal glowing flame emblem */}
          <circle cx="101.5" cy="63" r="5.8" fill="var(--brand-flame)" />
          <path
            d="M101.5 58.6C103.5 61 104.2 62.6 103.6 64.5C103.1 65.8 102.3 66.5 101.5 66.5C100.7 66.5 99.9 65.8 99.4 64.5C98.8 62.6 99.5 61 101.5 58.6Z"
            fill="#fff5dc"
          />
          {/* Brand wordmark */}
          <text
            x="111"
            y="63.3"
            fontSize="9.8"
            fontWeight="800"
            letterSpacing="0.7"
            fill="#ffffff"
            className="font-display"
          >
            {site.shortName.toUpperCase()}
          </text>
          <text
            x="111.4"
            y="69.5"
            fontSize="4.6"
            fontWeight="600"
            letterSpacing="1.6"
            fill="var(--brand-amber)"
          >
            ADVENTURE · NEPAL
          </text>
        </g>

        {/* Body panel seams & luggage compartment latches */}
        <path
          d="M84 55V77M204 55V77M124 73V77M164 73V77"
          fill="none"
          stroke="#1b2125"
          strokeOpacity=".35"
          strokeWidth="0.8"
        />
        <rect x="115" y="74.5" width="6" height="1.6" rx="0.6" fill="#2a3136" />
        <rect x="155" y="74.5" width="6" height="1.6" rx="0.6" fill="#2a3136" />
        {/* Side amber indicator lamps */}
        <rect x="26" y="75.2" width="5" height="2" rx="0.8" fill="#ffb84d" />
        <rect x="255" y="75.2" width="5" height="2" rx="0.8" fill="#ffb84d" />

        {/* Subtle body gloss highlight across upper flank */}
        <path
          d="M10 12H272L276 15H10Z"
          fill="#ffffff"
          opacity="0.45"
        />
      </g>

      {/* Panoramic tinted windows with passengers, driver & sky reflection */}
      <g clipPath="url(#coach-glass)">
        <rect width="300" height="58" fill="url(#coach-tint)" />
        {/* Warm cabin interior glow in dark mode */}
        <rect
          width="300"
          height="58"
          fill="var(--brand-amber)"
          className="opacity-0 dark:opacity-28"
        />
        {/* Passenger silhouettes with soft headrest edge */}
        {seats.map((x) => (
          <g key={x}>
            <rect x={x - 6} y="31" width="12" height="16" rx="3" fill="#2d3b43" />
            <circle cx={x} cy="32.5" r="4.1" fill="#5b6d77" />
            <path
              d={`M${x - 7.5} 47Q${x - 7.5} 37.5 ${x} 37.5T${x + 7.5} 47Z`}
              fill="#46565f"
            />
          </g>
        ))}
        {/* Driver & tilted steering wheel */}
        <circle cx="258" cy="31.5" r="4.8" fill="#70818a" />
        <path d="M249 52Q249 38 258 38T267 52Z" fill="#52626b" />
        <path d="M273 39L266 49" stroke="#9aa8b0" strokeWidth="2.1" strokeLinecap="round" />

        {/* Crisp glass reflections */}
        <path d="M32 10H56L34 54H12Z" fill="#fff" opacity=".13" />
        <path d="M118 10H148L126 54H96Z" fill="#fff" opacity=".09" />
        <path d="M196 10H214L194 54H176Z" fill="#fff" opacity=".11" />
        <path d="M254 10H266L246 54H234Z" fill="#fff" opacity=".14" />
      </g>

      {/* Window pillar mullions */}
      {pillars.map((x) => (
        <rect key={x} x={x} y="16" width="2.2" height="30" fill="#13191d" />
      ))}

      {/* Front LED destination sign above windshield */}
      <rect x="247" y="11" width="24" height="4.2" rx="1" fill="#14181b" />
      <text
        x="259"
        y="14.3"
        fontSize="3.2"
        fontWeight="700"
        textAnchor="middle"
        letterSpacing="0.5"
        fill="var(--brand-amber)"
      >
        NEPAL
      </text>

      {/* Folding front passenger door */}
      <g>
        <rect
          x="220"
          y="16"
          width="19"
          height="63"
          rx="1.5"
          fill="#263138"
          fillOpacity="0.16"
          stroke="#1b2125"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <rect x="222" y="18" width="15" height="28" rx="1" fill="#162026" />
        <rect x="222" y="18" width="15" height="28" rx="1" fill="var(--brand-amber)" className="opacity-0 dark:opacity-20" />
        <path d="M229.5 18V79" stroke="#1b2125" strokeOpacity="0.4" strokeWidth="0.7" />
        <path d="M224 18H231L226 46H222Z" fill="#fff" opacity=".12" />
        {/* Door handle */}
        <rect x="232" y="57" width="3.5" height="1.6" rx="0.6" fill="#cdd4d8" />
      </g>

      {/* Subtle body outline so coach pops against bright sky or snowy backdrops */}
      <path
        d="M8 23Q8 9 24 9H256Q276 9 283 25L293.5 55Q296 63 296 71V80Q296 86 290 86H14Q8 86 8 80Z"
        fill="none"
        stroke="#1b2125"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* Windshield wiper */}
      <path
        d="M279 49L266 36"
        stroke="#14181b"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Wing mirror arm & housing */}
      <path
        d="M279 21Q291 17 293 26V36"
        fill="none"
        stroke="#1b2125"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="289.5" y="29.5" width="6.2" height="13.5" rx="2.5" fill="#1f272c" />
      <rect x="291" y="31.5" width="2" height="9.5" rx="1" fill="#5e6d75" />

      {/* Front projector headlight + DRL & sculpted bumper */}
      <path
        d="M282 62.5Q292 61.5 294.5 67.5L295 72.5Q286.5 74 280.5 69.5Z"
        fill="#fff8e1"
        stroke="#b89a56"
        strokeWidth="0.6"
      />
      <circle cx="288.5" cy="67.5" r="2.2" fill="#ffe29a" />
      <rect x="290" y="76.5" width="7.5" height="6" rx="2" fill="#3a454c" />

      {/* Rear LED taillight cluster & mudflaps */}
      <rect x="8" y="56.5" width="3.8" height="13" rx="1" fill="#c4291c" />
      <rect x="8.6" y="65.5" width="2.6" height="3" rx="0.6" fill="#ffcf70" />
      <rect x="44" y="80" width="3" height="8" rx="0.6" fill="#14181b" />
      <rect x="204" y="80" width="3" height="8" rx="0.6" fill="#14181b" />

      {/* Wheel arches & spinning alloy wheels (exact geometry for road pose!) */}
      <path d="M47 86A19 19 0 0 1 85 86Z" fill="#0f1417" />
      <path d="M207 86A19 19 0 0 1 245 86Z" fill="#0f1417" />
      <Wheel cx={66} cy={84} r={14} className="journey-coach-wheel" />
      <Wheel cx={226} cy={84} r={14} className="journey-coach-wheel" />
    </svg>
  );
}
