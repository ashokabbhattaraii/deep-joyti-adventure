"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { FieldName } from "@/lib/inquiries/fields";
import { InquiryForm, type InquiryFormProps } from "./inquiry-form";

type PrefilledInquiryFormProps = InquiryFormProps & {
  /** Fields that a link may fill in, e.g. ?vehicle=suv#inquiry. */
  prefill: FieldName[];
};

function FormFromQuery({
  prefill,
  defaults,
  ...props
}: PrefilledInquiryFormProps) {
  const params = useSearchParams();
  const fromQuery = Object.fromEntries(
    prefill.flatMap((name) => {
      const value = params.get(name);
      return value ? [[name, value.slice(0, 160)]] : [];
    }),
  );

  // A new key starts a fresh form when the visitor picks another item.
  return (
    <InquiryForm
      key={params.toString()}
      defaults={{ ...defaults, ...fromQuery }}
      {...props}
    />
  );
}

export function PrefilledInquiryForm(props: PrefilledInquiryFormProps) {
  const { prefill, ...formProps } = props;

  return (
    <Suspense fallback={<InquiryForm {...formProps} />}>
      <FormFromQuery prefill={prefill} {...formProps} />
    </Suspense>
  );
}
