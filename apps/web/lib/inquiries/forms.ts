import type { Messages } from "next-intl";
import type { FieldName } from "./fields";

export type InquiryType = keyof Messages["Inquiry"]["types"];

export type FormField = { name: FieldName; required: boolean };

type FormDefinition = {
  fields: FormField[];
  /** The second date may not come before the first. */
  dateOrder?: { first: FieldName; second: FieldName; allowSameDay: boolean };
};

const required = (...names: FieldName[]): FormField[] =>
  names.map((name) => ({ name, required: true }));
const optional = (...names: FieldName[]): FormField[] =>
  names.map((name) => ({ name, required: false }));

/**
 * Every inquiry form on the site.
 *
 * Intentionally keeps only 3-4 essential required fields visible up front so
 * visitors can submit in seconds; optional details collapse neatly underneath.
 */
export const inquiryForms: Record<InquiryType, FormDefinition> = {
  general: {
    fields: [
      ...required("name", "email", "message"),
      ...optional("phone", "subject"),
    ],
  },
  tour: {
    fields: [
      ...required("tour", "name", "email", "phone"),
      ...optional("startDate", "travelers", "accommodation", "country", "message"),
    ],
  },
  vehicle: {
    fields: [
      ...required("vehicle", "pickup", "name", "phone"),
      ...optional(
        "dropoff",
        "pickupDate",
        "pickupTime",
        "returnDate",
        "passengers",
        "email",
        "whatsapp",
        "requirements",
      ),
    ],
    dateOrder: {
      first: "pickupDate",
      second: "returnDate",
      allowSameDay: true,
    },
  },
  transfer: {
    fields: [
      ...required("direction", "airport", "name", "phone"),
      ...optional(
        "destination",
        "flightNumber",
        "arrivalDate",
        "arrivalTime",
        "passengers",
        "luggage",
        "vehicle",
        "email",
        "message",
      ),
    ],
  },
  hotel: {
    fields: [
      ...required("destination", "checkIn", "name", "phone"),
      ...optional(
        "checkOut",
        "rooms",
        "guests",
        "accommodation",
        "email",
        "requirements",
      ),
    ],
    dateOrder: { first: "checkIn", second: "checkOut", allowSameDay: false },
  },
  custom: {
    fields: [
      ...required("destination", "name", "phone"),
      ...optional(
        "travelers",
        "startDate",
        "days",
        "travelStyle",
        "accommodation",
        "budget",
        "country",
        "email",
        "requirements",
        "message",
      ),
    ],
  },
  corporate: {
    fields: [
      ...required("organization", "destination", "name", "email"),
      ...optional(
        "purpose",
        "travelers",
        "startDate",
        "endDate",
        "transport",
        "accommodation",
        "phone",
        "message",
      ),
    ],
    dateOrder: { first: "startDate", second: "endDate", allowSameDay: true },
  },
};
