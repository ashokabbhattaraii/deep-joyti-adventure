import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Container, Section, SectionHeader } from "@repo/ui";
import { Photo } from "@/components/common/photo";
import { planJourney, vehicleSizes } from "@/lib/journey";
import type { Photo as PhotoData } from "@/types/content";
import { Coach } from "./coach";
import { FourWheelDrive } from "./four-wheel-drive";
import { RoadScenery } from "./road-scenery";

export type JourneyStop = {
  name: string;
  altitude: number;
  photo: PhotoData;
  note: string;
};

type RoadJourneyProps = { stops: JourneyStop[]; changeAt: number };

const cssVars = (vars: Record<string, number>) =>
  Object.fromEntries(
    Object.entries(vars).map(([name, value]) => [`--${name}`, value]),
  ) as CSSProperties;

/**
 * A drive across Nepal that follows the scroll: lib/journey.ts plots the road,
 * styles/journey.css ties it to the page.
 */
export function RoadJourney({ stops, changeAt }: RoadJourneyProps) {
  const t = useTranslations("Home.journey");
  const common = useTranslations("Common");
  const plan = planJourney(
    stops.map(({ altitude }) => altitude),
    changeAt,
  );
  const vehicles = [
    { key: "coach", Drawing: Coach, size: vehicleSizes.coach },
    {
      key: "four-wheel",
      Drawing: FourWheelDrive,
      size: vehicleSizes.fourWheel,
    },
  ] as const;

  return (
    <Section space="none" className="pt-16 sm:pt-24">
      <style>{plan.css}</style>
      <Container>
        <SectionHeader title={t("title")} lead={t("lead")} />
      </Container>

      <div
        className="journey-track mt-10 sm:mt-12"
        style={cssVars({ travel: plan.travel })}
      >
        <div className="journey-stage">
          <div className="journey-photos">
            {stops.map(({ name, photo }) => (
              <div key={name} className="relative">
                <Photo
                  photo={photo}
                  decorative
                  sizes="(min-aspect-ratio: 5/4) 100vw, 180vw"
                  className="object-[50%_16%]"
                />
              </div>
            ))}
          </div>

          <svg
            viewBox="0 0 480 100"
            preserveAspectRatio="none"
            aria-hidden
            className="journey-ridge"
          >
            <path d="M0 100V68C30 60 46 55 70 62S104 71 128 63S168 49 196 58S236 70 262 64S300 48 330 55S374 68 400 58S452 46 480 54V100Z" />
          </svg>

          <div className="journey-world">
            <RoadScenery
              road={plan.road}
              width={plan.width}
              roughFrom={plan.roughFrom}
              milestones={plan.stops}
              className="journey-scenery"
              style={cssVars({ width: plan.width })}
            />
            <ol>
              {stops.map(({ name, altitude, note }, index) => (
                <li
                  key={name}
                  className="journey-stop"
                  style={cssVars(plan.stops[index]!)}
                >
                  <h3 className="flex items-baseline justify-between gap-4 font-display text-heading font-semibold">
                    {name}
                    <span className="font-sans text-sm text-ink-muted tabular-nums">
                      {common("metres", { value: altitude })}
                    </span>
                  </h3>
                  <p className="mt-1.5 text-ink-muted">{note}</p>
                </li>
              ))}
            </ol>
          </div>

          {vehicles.map(({ key, Drawing, size }) => (
            <Drawing
              key={key}
              className={`journey-vehicle journey-${key}`}
              style={cssVars({
                width: size.width,
                height: size.height,
                axle: size.axle,
              })}
            />
          ))}

          <p aria-hidden className="journey-altimeter">
            <span className="journey-altitude font-display text-title font-medium" />
            <span className="block text-sm text-ink-muted">
              {t("altitude")}
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
