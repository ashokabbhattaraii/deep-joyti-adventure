import { getLocale, getTranslations } from "next-intl/server";
import { DirectContact } from "@/components/common/direct-contact";
import { PageHero } from "@/components/common/page-hero";
import { InquirySection } from "@/components/forms/inquiry-section";
import { PrefilledInquiryForm } from "@/components/forms/prefilled-inquiry-form";
import { getPhoto } from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { routes } from "@/lib/routes";
import { createPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return createPageMetadata("plan", routes.plan, await getPhoto("mustang"));
}

export default async function PlanPage() {
  const [t, locale, heroPhoto] = await Promise.all([
    getTranslations("Plan"),
    getLocale(),
    getPhoto("mustang"),
  ]);
  const steps = [t("next1"), t("next2"), t("next3")];

  return (
    <>
      <PageHero
        title={t("title")}
        lead={t("lead")}
        photo={heroPhoto}
        crumbs={[{ label: t("title") }]}
      />
      <InquirySection
        title={t("formTitle")}
        lead={t("formLead")}
        aside={
          <div className="grid gap-8">
            <div>
              <h3 className="font-semibold">{t("nextTitle")}</h3>
              <ol className="mt-3 space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span
                      aria-hidden
                      className="font-display text-xl leading-snug font-semibold text-primary-ink"
                    >
                      {formatNumber(index + 1, locale)}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mb-3 font-semibold">{t("preferTalk")}</h3>
              <DirectContact />
            </div>
          </div>
        }
      >
        <PrefilledInquiryForm type="custom" prefill={["destination"]} />
      </InquirySection>
    </>
  );
}
