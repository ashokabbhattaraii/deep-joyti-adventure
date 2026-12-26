import type { ComponentProps } from "react";

type RoadSceneryProps = ComponentProps<"svg"> & {
  road: string;
  width: number;
  /** Where the asphalt ends and the track begins. */
  roughFrom: number;
  milestones: { x: number; y: number }[];
};

/** The ground, the road on top of it and a milestone at every stop. */
export function RoadScenery({
  road,
  width,
  roughFrom,
  milestones,
  ...props
}: RoadSceneryProps) {
  return (
    <svg viewBox={`0 0 ${width} 100`} aria-hidden {...props}>
      <defs>
        <path id="journey-road" d={road} />
        <clipPath id="journey-asphalt">
          <rect width={roughFrom} height="100" />
        </clipPath>
        <clipPath id="journey-track">
          <rect x={roughFrom} width={width} height="100" />
        </clipPath>
      </defs>

      {milestones.map(({ x, y }) => (
        <g key={x} transform={`translate(${x + 18} ${y - 0.6})`}>
          <path d="M-1.3 1V-2.6Q-1.3-4 0-4T1.3-2.6V1Z" fill="#fff" />
          <path
            d="M-1.3-1.9V-2.6Q-1.3-4 0-4T1.3-2.6V-1.9Z"
            fill="var(--brand-flame)"
          />
        </g>
      ))}

      <use href="#journey-road" fill="var(--surface)" />
      <g fill="none" strokeLinejoin="round" transform="translate(0 1.1)">
        <g clipPath="url(#journey-asphalt)">
          <use href="#journey-road" stroke="#3d484e" strokeWidth="2.2" />
          <use
            href="#journey-road"
            stroke="var(--brand-amber)"
            strokeWidth=".3"
            strokeDasharray="3 2.5"
          />
        </g>
        <g clipPath="url(#journey-track)">
          <use href="#journey-road" stroke="#8a6a4b" strokeWidth="2.2" />
          <use
            href="#journey-road"
            stroke="#5f4630"
            strokeWidth=".7"
            strokeDasharray=".1 1.7"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
