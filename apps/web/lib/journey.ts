/**
 * Geometry of the road in <RoadJourney>. The unit is 1% of the stage height,
 * available in CSS as `--u`, so the scene has the same shape on every screen.
 *
 * The page scroll moves a camera along the road at a steady pace. The coach
 * drives below it until the change point. There it parks, the camera rolls on
 * to the waiting 4WD, and that one drives the rest.
 */

/** Distance between two stops. */
const LEG = 100;
/** Road drawn before the first stop and after the last, for wide screens. */
const LEAD = 110;
const TAIL = 260;
/** Height on the stage of the lowest and highest stop. */
const LOW = 72;
const HIGH = 50;
/** How far ahead of the parked coach the 4WD waits. */
const CHANGE_GAP = 27;
const STEP = 5;

/** Sizes of the drawings in coach.tsx and four-wheel-drive.tsx. */
export const vehicleSizes = {
  coach: { width: 30, height: 9.8, axle: 14.6, wheelbase: 16, wheel: 1.4 },
  fourWheel: { width: 16, height: 7.4, axle: 8, wheelbase: 8.8, wheel: 1.4 },
} as const;

type VehicleSize = (typeof vehicleSizes)[keyof typeof vehicleSizes];
type Pose = { x: number; y: number; tilt: number };
type Frame = { at: number; css: string };

const round = (value: number) => Math.round(value * 100) / 100;

function keyframes(name: string, frames: Frame[]) {
  const steps = frames.map(({ at, css }) => `${round(at * 100)}%{${css}}`);
  return `@keyframes ${name}{${steps.join("")}}`;
}

function range(from: number, to: number, step: number) {
  const values: number[] = [];
  for (let value = from; value < to; value += step) values.push(value);
  return [...values, to];
}

/**
 * @param altitudes Metres above sea level of each stop, in driving order.
 * @param changeAt Index of the stop where the coach hands over to the 4WD.
 */
export function planJourney(altitudes: number[], changeAt: number) {
  const lowest = Math.min(...altitudes);
  const highest = Math.max(...altitudes);
  const scale = (LOW - HIGH) / (highest - lowest);
  const toY = (altitude: number) => LOW - (altitude - lowest) * scale;

  const last = altitudes.length - 1;
  const travel = last * LEG;
  const change = changeAt * LEG;
  const waiting = change + CHANGE_GAP;

  /** Height of the road surface. Stops are level, hills lie between them. */
  function roadY(x: number) {
    const leg = Math.min(Math.max(Math.floor((x - LEAD) / LEG), 0), last - 1);
    const t = (x - LEAD) / LEG - leg;
    const from = toY(altitudes[leg]!);
    const to = toY(altitudes[leg + 1]!);
    const eased = t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
    const hills = 1.4 * Math.sin(2 * Math.PI * t) ** 2;
    const rough = x > LEAD + waiting + 4 && t < 1;
    const ruts = rough ? 0.3 * Math.sin(14 * Math.PI * t) ** 2 : 0;
    return from + (to - from) * eased - hills - ruts;
  }

  /** Both axles stand on the road. */
  function pose(x: number, { wheelbase }: VehicleSize): Pose {
    const back = roadY(x - wheelbase / 2);
    const front = roadY(x + wheelbase / 2);
    const tilt = (Math.atan2(front - back, wheelbase) * 180) / Math.PI;
    return { x, y: (back + front) / 2, tilt };
  }

  /** Where a vehicle is on screen while the camera is at `camera`. */
  function poseFrame(camera: number, road: number, size: VehicleSize): Frame {
    const { y, tilt } = pose(LEAD + road, size);
    const x = `calc(var(--u)*${round(road - camera)})`;
    return {
      at: camera / travel,
      css: `transform:translate3d(${x},calc(var(--u)*${round(y)}),0) rotate(${round(tilt)}deg)`,
    };
  }

  function wheelFrames(from: number, to: number, { wheel }: VehicleSize) {
    const still = "rotate:0turn";
    const turned = `rotate:${round((to - from) / (2 * Math.PI * wheel))}turn`;
    return [
      { at: 0, css: still },
      { at: from / travel, css: still },
      { at: to / travel, css: turned },
      { at: 1, css: turned },
    ];
  }

  const { coach, fourWheel } = vehicleSizes;
  const width = LEAD + travel + TAIL;
  const surface = range(0, width, 2).map((x) => `${x} ${round(roadY(x))}`);
  const altitudeAt = (x: number) =>
    Math.min(Math.round(lowest + (LOW - roadY(LEAD + x)) / scale), highest);

  return {
    width,
    travel,
    /** Closed below the screen, so the same path is the ground and the road. */
    road: `M0 120L${surface.join("L")}L${width} 120`,
    roughFrom: LEAD + waiting,
    stops: altitudes.map((altitude, index) => ({
      x: LEAD + index * LEG,
      y: round(toY(altitude)),
      at: index / last,
    })),
    css: [
      keyframes("journey-camera", [
        { at: 0, css: `transform:translate3d(calc(var(--u)*${-LEAD}),0,0)` },
        {
          at: 1,
          css: `transform:translate3d(calc(var(--u)*${-LEAD - travel}),0,0)`,
        },
      ]),
      keyframes("journey-coach", [
        ...range(0, change, STEP).map((x) => poseFrame(x, x, coach)),
        poseFrame(travel, change, coach),
      ]),
      keyframes("journey-four-wheel", [
        poseFrame(0, waiting, fourWheel),
        ...range(waiting, travel, 1.5).map((x) => poseFrame(x, x, fourWheel)),
      ]),
      keyframes("journey-coach-wheel", wheelFrames(0, change, coach)),
      keyframes(
        "journey-four-wheel-wheel",
        wheelFrames(waiting, travel, fourWheel),
      ),
      keyframes(
        "journey-altitude",
        range(0, travel, STEP).map((x) => ({
          at: x / travel,
          css: `--altitude:${altitudeAt(x)}`,
        })),
      ),
    ].join(""),
  };
}
