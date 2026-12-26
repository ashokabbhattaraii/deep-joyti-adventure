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
 * Every inquiry form on the site. Add, remove or reorder fields here and the
 * form, its validation and its WhatsApp message all follow.
 */
export const inquiryForms: Record<InquiryType, FormDefinition> = {
  general: {
    fields: [
      ...required("name", "email"),
      ...optional("phone", "subject"),
      ...required("message"),
    ],
  },
  tour: {
    fields: [
      ...required("tour", "startDate", "travelers"),
      ...optional("accommodation"),
      ...required("name", "email", "phone"),
      ...optional("country", "message"),
    ],
  },
  vehicle: {
    fields: [
      ...required("vehicle", "passengers", "pickup", "dropoff"),
      ...required("pickupDate", "pickupTime"),
      ...optional("returnDate", "whatsapp"),
      ...required("name", "email", "phone"),
      ...optional("requirements"),
    ],
    dateOrder: {
      first: "pickupDate",
      second: "returnDate",
      allowSameDay: true,
    },
  },
  transfer: {
    fields: [
      ...required("direction", "airport", "destination", "flightNumber"),
      ...required("arrivalDate", "arrivalTime", "passengers"),
      ...optional("luggage", "vehicle"),
      ...required("name", "email", "phone"),
      ...optional("message"),
    ],
  },
  hotel: {
    fields: [
      ...required("destination"),
      ...optional("accommodation"),
      ...required("checkIn", "checkOut", "rooms", "guests"),
      ...required("name", "email", "phone"),
      ...optional("requirements"),
    ],
    dateOrder: { first: "checkIn", second: "checkOut", allowSameDay: false },
  },
  custom: {
    fields: [
      ...required("destination", "travelers"),
      ...optional("startDate", "days", "travelStyle", "accommodation"),
      ...optional("budget"),
      ...required("country", "name", "email", "phone"),
      ...optional("requirements", "message"),
    ],
  },
  corporate: {
    fields: [
      ...required("organization", "purpose", "destination", "travelers"),
      ...optional("startDate", "endDate", "transport", "accommodation"),
      ...required("name", "email", "phone"),
      ...optional("message"),
    ],
    dateOrder: { first: "startDate", second: "endDate", allowSameDay: true },
  },
};
