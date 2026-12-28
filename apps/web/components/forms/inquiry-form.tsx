"use client";

import { useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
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

/**
 * One compact form for every inquiry type.
 * Essential required fields show immediately; optional details sit inside an
 * expandable section so visitors never face a wall of inputs.
 */
export function InquiryForm({ type, defaults, className }: InquiryFormProps) {
  const t = useTranslations("Inquiry");
  const common = useTranslations("Common");
  const locale = useLocale();
  const createMessage = useInquiryMessage(type);
  const { fields } = inquiryForms[type];
  const schema = useMemo(() => createInquirySchema(type), [type]);
  const trapRef = useRef<HTMLInputElement>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [failed, setFailed] = useState(false);

  const primaryFields = fields.filter((f) => f.required);
  const optionalFields = fields.filter((f) => !f.required);

  // Auto-open optional section if a prefilled default exists for an optional field.
  const hasOptionalDefault = optionalFields.some(
    ({ name }) => Boolean(defaults?.[name]?.trim()),
  );
  const [showOptional, setShowOptional] = useState(hasOptionalDefault);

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

  const hasOptionalError = optionalFields.some(
    ({ name }) => Boolean(errors[name]),
  );
  const optionalExpanded = showOptional || hasOptionalError;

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
          setShowOptional(hasOptionalDefault);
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
        "rounded-panel border border-line bg-surface-raised p-5 text-ink sm:p-7",
        className,
      )}
    >
      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        {primaryFields.map(({ name, required }) => (
          <InquiryField
            key={name}
            name={name}
            required={required}
            error={errors[name]?.message}
            registration={register(name)}
          />
        ))}
      </div>

      {optionalFields.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <button
            type="button"
            aria-expanded={optionalExpanded}
            onClick={() => setShowOptional((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-control px-1 py-1 text-sm font-medium text-primary-ink transition-colors hover:underline"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-200",
                optionalExpanded && "rotate-180",
              )}
              aria-hidden
            />
            <span>
              {optionalExpanded ? "Hide extra details" : "Add extra details"} (
              {common("optional")})
            </span>
            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-muted tabular-nums">
              {optionalFields.length}
            </span>
          </button>

          {optionalExpanded && (
            <div className="mt-4 grid gap-x-5 gap-y-5 sm:grid-cols-2">
              {optionalFields.map(({ name, required }) => (
                <InquiryField
                  key={name}
                  name={name}
                  required={required}
                  error={errors[name]?.message}
                  registration={register(name)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div aria-hidden className="absolute -left-[999rem]">
        <input ref={trapRef} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <p role="alert" className="mt-5 font-medium text-danger empty:hidden">
        {invalid ? t("checkFields") : failed ? t("failed") : null}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="lg" loading={isSubmitting}>
          {isSubmitting ? t("submitting") : t("submit")}
        </Button>
        <p className="text-sm text-ink-muted">{t("privacy")}</p>
      </div>
    </form>
  );
}
