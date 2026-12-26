type WheelProps = { cx: number; cy: number; r: number; className: string };

/** A tyre with a holed steel rim, so its turning is visible. */
export function Wheel({ cx, cy, r, className }: WheelProps) {
  return (
    <g className={className} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r={r} fill="#14181b" />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="#cdd4d8" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle
          key={angle}
          cx={cx}
          cy={cy - r * 0.4}
          r={r * 0.11}
          fill="#4b585e"
          transform={`rotate(${angle} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.17} fill="#5e6a70" />
    </g>
  );
}
