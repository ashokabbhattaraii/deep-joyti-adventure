"use client";

import { useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Button, cn } from "@repo/ui";
import { useInquiryMessage } from "@/hooks/use-inquiry-message";
import { inquiryForms, type InquiryType } from "@/lib/inquiries/forms";
import {
  createInquirySchema,
  type InquiryValues,
} from "@/lib/inquiries/schema";
import { submitInquiry } from "@/lib/inquiries/submit";
import { InquiryField } from "./inquiry-field";
import { InquirySuccess } from "./inquiry-success";

export type InquiryFormProps = {
  type: InquiryType;
  defaults?: InquiryValues;
  className?: string;
};

type Sent = { reference: string; stored: boolean; message: string };

/** One form for every inquiry. Its fields come from lib/inquiries/forms.ts. */
export function InquiryForm({ type, defaults, className }: InquiryFormProps) {
  const t = useTranslations("Inquiry");
  const locale = useLocale();
  const createMessage = useInquiryMessage(type);
  const { fields } = inquiryForms[type];
  const schema = useMemo(() => createInquirySchema(type), [type]);
  const trapRef = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [failed, setFailed] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryValues>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(
      fields.map(({ name }) => [name, defaults?.[name] ?? ""]),
    ),
  });

  const onSubmit = handleSubmit(async (values) => {
    setFailed(false);
    try {
      const result = await submitInquiry({
        type,
        locale,
        values,
        trap: trapRef.current?.value ?? "",
      });
      if (!result.ok) return setFailed(true);
      setSent({
        reference: result.reference,
        stored: result.stored,
        message: createMessage(values, result.reference),
      });
    } catch {
      setFailed(true);
    }
  });

  if (sent) {
    return (
      <InquirySuccess
        {...sent}
        onReset={() => {
          reset();
          setSent(null);
        }}
      />
    );
  }

  const invalid = Object.keys(errors).length > 0;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={cn(
        "rounded-panel border border-line bg-surface-raised p-5 text-ink sm:p-8",
        className,
      )}
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {fields.map(({ name, required }) => (
          <InquiryField
            key={name}
            name={name}
            required={required}
            error={errors[name]?.message}
            registration={register(name)}
          />
        ))}
      </div>

      <div aria-hidden className="absolute -left-[999rem]">
        <input ref={trapRef} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <p role="alert" className="mt-6 font-medium text-danger empty:hidden">
        {invalid ? t("checkFields") : failed ? t("failed") : null}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="lg" loading={isSubmitting}>
          {isSubmitting ? t("submitting") : t("submit")}
        </Button>
        <p className="text-sm text-ink-muted">{t("privacy")}</p>
      </div>
    </form>
  );
}
