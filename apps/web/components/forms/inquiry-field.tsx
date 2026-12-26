"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Field, Input, Select, Textarea } from "@repo/ui";
import {
  getFieldSpec,
  optionGroup,
  type FieldName,
} from "@/lib/inquiries/fields";
import type { ErrorKey } from "@/lib/inquiries/schema";

type InquiryFieldProps = {
  name: FieldName;
  required: boolean;
  error?: string;
  registration: UseFormRegisterReturn;
};

/** Draws one field from its spec, with its label, hint and error connected. */
export function InquiryField({
  name,
  required,
  error,
  registration,
}: InquiryFieldProps) {
  const t = useTranslations("Inquiry");
  const common = useTranslations("Common");
  const id = useId();
  const { kind, options, autoComplete } = getFieldSpec(name);

  const hintKey = `hints.${name}` as Parameters<typeof t.has>[0];
  const hint = t.has(hintKey) ? t(hintKey as "hints.phone") : undefined;

  const control = {
    id,
    "aria-required": required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    ...registration,
  };

  return (
    <Field
      id={id}
      label={t(`fields.${name}`)}
      hint={hint}
      error={error && t(`errors.${error as ErrorKey}`)}
      optionalLabel={required ? undefined : `(${common("optional")})`}
      className={kind === "textarea" ? "sm:col-span-2" : undefined}
    >
      {kind === "textarea" ? (
        <Textarea {...control} />
      ) : kind === "select" ? (
        <Select {...control}>
          <option value="">{t("choose")}</option>
          {options?.map((option) => (
            <option key={option} value={option}>
              {t(
                `options.${optionGroup(name)}.${option}` as "options.vehicle.car",
              )}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          {...control}
          type={kind}
          autoComplete={autoComplete}
          min={kind === "number" ? 1 : undefined}
          inputMode={kind === "number" ? "numeric" : undefined}
        />
      )}
    </Field>
  );
}
