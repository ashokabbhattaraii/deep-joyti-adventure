"use client";

import { useTranslations } from "next-intl";
import { getFieldSpec, optionGroup } from "@/lib/inquiries/fields";
import { inquiryForms, type InquiryType } from "@/lib/inquiries/forms";
import type { InquiryValues } from "@/lib/inquiries/schema";

/** Turns a completed form into readable text for WhatsApp and email. */
export function useInquiryMessage(type: InquiryType) {
  const t = useTranslations("Inquiry");

  return (values: InquiryValues, reference: string) => {
    const lines = inquiryForms[type].fields.flatMap(({ name }) => {
      const value = values[name]?.trim();
      if (!value) return [];

      const text =
        getFieldSpec(name).kind === "select"
          ? t(`options.${optionGroup(name)}.${value}` as "options.vehicle.car")
          : value;
      return [`${t(`fields.${name}`)}: ${text}`];
    });

    return [
      t("messageIntro"),
      "",
      `${t(`types.${type}`)} (${reference})`,
      ...lines,
    ].join("\n");
  };
}
