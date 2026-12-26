"use server";

import { randomInt } from "node:crypto";
import { hasLocale } from "next-intl";
import { defaultLocale, locales } from "@/i18n/config";
import { inquiryForms, type InquiryType } from "./forms";
import { createInquirySchema, type InquiryValues } from "./schema";
import { saveInquiry } from "./store";

export type SubmitInquiryInput = {
  type: InquiryType;
  locale: string;
  values: InquiryValues;
  /** Hidden from people. Only bots fill it in. */
  trap: string;
};

export type SubmitInquiryResult =
  { ok: true; stored: boolean; reference: string } | { ok: false };

/** No 0/O or 1/I, so a reference survives being read out over the phone. */
const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function createReference(now: Date) {
  const date = now.toISOString().slice(2, 10).replaceAll("-", "");
  const code = Array.from(
    { length: 5 },
    () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)],
  ).join("");
  return `DJ-${date}-${code}`;
}

/** Server Actions are public endpoints, so nothing from the browser is trusted. */
export async function submitInquiry(
  input: SubmitInquiryInput,
): Promise<SubmitInquiryResult> {
  if (!input || input.trap) return { ok: false };
  if (!Object.hasOwn(inquiryForms, input.type)) return { ok: false };

  const parsed = createInquirySchema(input.type).safeParse(input.values);
  if (!parsed.success) return { ok: false };

  const now = new Date();
  const reference = createReference(now);
  const stored = await saveInquiry({
    reference,
    type: input.type,
    status: "new",
    locale: hasLocale(locales, input.locale) ? input.locale : defaultLocale,
    values: parsed.data,
    createdAt: now.toISOString(),
  });

  return { ok: true, stored, reference };
}
