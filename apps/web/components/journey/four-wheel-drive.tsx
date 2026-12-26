import type { ComponentProps } from "react";
import { Wheel } from "./wheel";

/** The 4WD with bags on its roof rack. 10 units are 1 `--u`. */
export function FourWheelDrive(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 160 74" aria-hidden {...props}>
      <defs>
        <linearGradient id="jeep-beam" x1="0" x2="1">
          <stop stopColor="var(--brand-amber)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--brand-amber)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="80" cy="73" rx="72" ry="2.6" fill="#000" opacity=".28" />
      <path
        d="M152 42L290 24V80L152 50Z"
        fill="url(#jeep-beam)"
        className="not-dark:hidden"
      />

      {/* Roof rack and bags */}
      <rect x="22" y="1" width="24" height="9" rx="4" fill="#3f6f8c" />
      <rect x="44" y="3" width="19" height="7" rx="3" fill="#b8432f" />
      <rect x="62" y="0" width="17" height="10" rx="4" fill="#59713f" />
      <path
        d="M14 11H92M20 11V14M54 11V14M86 11V14"
        stroke="#20272b"
        strokeWidth="1.8"
      />

      {/* Spare wheel, body and bonnet */}
      <rect x="0" y="28" width="7" height="22" rx="3" fill="#14181b" />
      <path
        d="M7 36L11 18Q12 13 17 13H88Q93 13 96 17L107 33L146 36Q154 37 154 45V57Q154 60 151 60H10Q6 60 6 56Z"
        fill="var(--brand-flame)"
      />
      <path d="M11 18Q12 13 17 13H88Q93 13 96 17L97.5 19H10.8Z" fill="#fff" />
      <path d="M6 52H154V57Q154 60 151 60H10Q6 60 6 56Z" fill="#2a3136" />

      {/* Glass, with two passengers and the driver */}
      <path
        d="M14 32L16.5 21H39V32ZM43 21H67V32H43ZM71 21H90L99 32H71Z"
        fill="#1f282d"
      />
      <path
        d="M14 32L16.5 21H39V32ZM43 21H67V32H43ZM71 21H90L99 32H71Z"
        fill="var(--brand-amber)"
        className="opacity-0 dark:opacity-25"
      />
      <circle cx="30" cy="27" r="3.2" fill="#54636b" />
      <circle cx="57" cy="27" r="3.2" fill="#54636b" />
      <circle cx="82" cy="27" r="3.4" fill="#6b7a82" />
      <path d="M76 21H82L77 32H71Z" fill="#fff" opacity=".12" />

      {/* Doors, handles and lamps */}
      <path
        d="M41 20V52M69 20V52M102 34L99 52"
        fill="none"
        stroke="var(--brand-ember)"
        strokeOpacity=".7"
      />
      <path d="M60 38H65M91 38H96" stroke="#20272b" strokeWidth="1.6" />
      <path d="M145 38H152Q154 41 154 46H147Q144 44 145 38Z" fill="#fff4d8" />
      <rect x="6" y="38" width="3" height="8" rx="1" fill="#c4291c" />
      <rect x="150" y="51" width="7" height="7" rx="2" fill="#4b585e" />

      <path d="M18 60A18 18 0 0 1 54 60Z" fill="#14181b" />
      <path d="M106 60A18 18 0 0 1 142 60Z" fill="#14181b" />
      <Wheel cx={36} cy={60} r={14} className="journey-four-wheel-wheel" />
      <Wheel cx={124} cy={60} r={14} className="journey-four-wheel-wheel" />
    </svg>
  );
}
