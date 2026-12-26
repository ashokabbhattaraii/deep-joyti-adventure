import { useTranslations } from "next-intl";
import { Heading, cn } from "@repo/ui";
import { CheckList } from "@/components/common/check-list";
import { FactList } from "@/components/common/fact-list";
import { LinkButton } from "@/components/common/link-button";
import { Photo } from "@/components/common/photo";
import { Price } from "@/components/common/price";
import { WhatsAppLink } from "@/components/common/whatsapp-link";
import { routes } from "@/lib/routes";
import type { Activity } from "@/types/content";

type ActivityRowProps = { activity: Activity; flipped: boolean };

export function ActivityRow({ activity, flipped }: ActivityRowProps) {
  const t = useTranslations("Activities");
  const common = useTranslations("Common");
  const { slug, name, summary, photo } = activity;

  return (
    <article
      id={slug}
      className="grid scroll-mt-28 gap-8 lg:grid-cols-12 lg:gap-16"
    >
      <div
        className={cn(
          "group lamp-light relative aspect-[4/3] scroll-unfold overflow-clip rounded-media lg:col-span-7 lg:aspect-auto lg:min-h-[30rem]",
          flipped && "lg:order-last",
        )}
      >
        <Photo
          photo={photo}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="photo-zoom scroll-drift"
        />
      </div>
      <div className="self-center lg:col-span-5">
        <Heading>{name}</Heading>
        <p className="mt-3 text-lead">{summary}</p>
        <FactList
          className="mt-5 border-y border-line"
          facts={[
            { label: t("location"), value: activity.location },
            { label: t("duration"), value: activity.duration },
            {
              label: t("difficulty"),
              value:
                activity.difficulty &&
                common(`difficulty.${activity.difficulty}`),
            },
            {
              label: t("price"),
              value: <Price amount={activity.priceNpr} unit="perPerson" />,
            },
          ]}
        />
        <h3 className="mt-5 font-semibold">{t("goodToKnow")}</h3>
        <CheckList
          items={activity.goodToKnow}
          className="mt-2 text-ink-muted"
        />
        <div className="mt-7 flex flex-wrap gap-3">
          <LinkButton
            href={`${routes.contact}?subject=${encodeURIComponent(name)}#inquiry`}
          >
            {t("inquire", { name })}
          </LinkButton>
          <WhatsAppLink subject={name} />
        </div>
      </div>
    </article>
  );
}
