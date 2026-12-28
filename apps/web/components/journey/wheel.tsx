type WheelProps = { cx: number; cy: number; r: number; className: string };

/**
 * Realistic multi-layer tourist coach / 4WD wheel with rubber sidewall,
 * deep-dish alloy rim, machined spoke cutouts, lug bolts, and hubcap.
 * `transform-box: view-box` keeps rotation dead-center on Safari/iOS/Firefox.
 */
export function Wheel({ cx, cy, r, className }: WheelProps) {
  return (
    <g
      className={className}
      style={{
        transformOrigin: `${cx}px ${cy}px`,
        transformBox: "view-box",
      }}
    >
      {/* Outer rubber tyre */}
      <circle cx={cx} cy={cy} r={r} fill="#14181b" />
      {/* Subtle sidewall highlight ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.88}
        fill="none"
        stroke="#2c353b"
        strokeWidth={r * 0.08}
      />
      {/* Tyre tread notches around perimeter so spin speed reads unmistakably */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
        <rect
          key={`t-${angle}`}
          x={cx - r * 0.06}
          y={cy - r * 0.99}
          width={r * 0.12}
          height={r * 0.11}
          rx={r * 0.03}
          fill="#222a30"
          transform={`rotate(${angle} ${cx} ${cy})`}
        />
      ))}
      {/* Deep inner rim lip */}
      <circle cx={cx} cy={cy} r={r * 0.68} fill="#8a969d" />
      {/* Machined alloy face */}
      <circle cx={cx} cy={cy} r={r * 0.6} fill="#dde3e7" />
      {/* Ventilation cutouts */}
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={`s-${angle}`} transform={`rotate(${angle} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy - r * 0.42} r={r * 0.115} fill="#2f3a40" />
          <circle cx={cx} cy={cy - r * 0.24} r={r * 0.045} fill="#5e6a70" />
        </g>
      ))}
      {/* Inner recessed rim ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.31}
        fill="none"
        stroke="#9aa5ac"
        strokeWidth={r * 0.05}
      />
      {/* Hubcap with brand ember dot */}
      <circle cx={cx} cy={cy} r={r * 0.18} fill="#3d4950" />
      <circle cx={cx} cy={cy} r={r * 0.09} fill="var(--brand-flame)" />
    </g>
  );
}
