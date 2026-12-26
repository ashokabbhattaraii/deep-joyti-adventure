import type { Messages } from "next-intl";
import { z } from "zod";
import { getFieldSpec, type FieldName } from "./fields";
import { inquiryForms, type InquiryType } from "./forms";

/** Schemas return message keys, so errors appear in the visitor's language. */
export type ErrorKey = keyof Messages["Inquiry"]["errors"];
const key = (name: ErrorKey) => name;

export type InquiryValues = Partial<Record<FieldName, string>>;

/** The earliest date it still is somewhere on Earth, so no time zone loses. */
const earliestToday = () =>
  new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10);

function valueSchema(name: FieldName): z.ZodType<string, string> {
  const { kind, max = 160, options } = getFieldSpec(name);
  const text = z.string().trim();

  switch (kind) {
    case "email":
      return text.pipe(z.email(key("email")));
    case "tel":
      return text.regex(/^\+?[\d\s().-]+$/, key("phone")).refine((value) => {
        const digits = value.replace(/\D/g, "").length;
        return digits >= 7 && digits <= 15;
      }, key("phone"));
    case "number":
      return text
        .regex(/^[1-9]\d*$/, key("number"))
        .refine((value) => Number(value) <= max, key("tooMany"));
    case "date":
      return text
        .regex(/^\d{4}-\d{2}-\d{2}$/, key("required"))
        .refine((value) => value >= earliestToday(), key("pastDate"));
    case "time":
      return text.regex(/^\d{2}:\d{2}$/, key("required"));
    case "select":
      return text.refine(
        (value) => options?.includes(value) ?? false,
        key("option"),
      );
    default:
      return text.max(max, key("tooLong"));
  }
}

function fieldSchema(name: FieldName, required: boolean) {
  const filled = z
    .string({ error: key("required") })
    .trim()
    .min(1, key("required"))
    .pipe(valueSchema(name));

  return required
    ? filled
    : z.union([z.literal(""), z.undefined(), valueSchema(name)], {
        error: (issue) => firstMessage(issue.errors) ?? key("option"),
      });
}

/** Unions hide the useful message inside the last branch. Bring it back out. */
function firstMessage(errors: unknown): string | undefined {
  const branches = errors as { message?: string }[][] | undefined;
  return branches?.at(-1)?.[0]?.message;
}

export function createInquirySchema(type: InquiryType) {
  const { fields, dateOrder } = inquiryForms[type];
  const shape = Object.fromEntries(
    fields.map(({ name, required }) => [name, fieldSchema(name, required)]),
  );

  return z.object(shape).superRefine((values, context) => {
    if (!dateOrder) return;
    const first = values[dateOrder.first];
    const second = values[dateOrder.second];
    if (!first || !second) return;

    const valid = dateOrder.allowSameDay ? second >= first : second > first;
    if (!valid) {
      context.addIssue({
        code: "custom",
        path: [dateOrder.second],
        message: key("dateOrder"),
      });
    }
  });
}
