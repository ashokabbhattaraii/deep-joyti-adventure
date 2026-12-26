import { useTranslations } from "next-intl";
import { DirectContact } from "@/components/common/direct-contact";
import { InquiryFormOnView } from "@/components/forms/inquiry-form-on-view";
import { InquirySection } from "@/components/forms/inquiry-section";

export function QuickInquiry() {
  const t = useTranslations("Home.inquiry");

  return (
    <InquirySection
      title={t("title")}
      lead={t("lead")}
      aside={<DirectContact />}
    >
      <InquiryFormOnView type="general" />
    </InquirySection>
  );
}
