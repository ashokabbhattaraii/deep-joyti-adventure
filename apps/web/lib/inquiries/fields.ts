import type { Messages } from "next-intl";

export type FieldName = keyof Messages["Inquiry"]["fields"];
type OptionGroup = keyof Messages["Inquiry"]["options"];

type FieldSpec = {
  kind:
    | "text"
    | "email"
    | "tel"
    | "number"
    | "date"
    | "time"
    | "select"
    | "textarea";
  /** Largest number allowed, or longest text. */
  max?: number;
  autoComplete?: string;
  options?: readonly string[];
};

const vehicleOptions = [
  "car",
  "suv",
  "jeep",
  "hiace",
  "minibus",
  "bus",
  "unsure",
] as const;

/** How each field behaves, wherever it is used. Labels are in messages. */
export const fieldSpecs = {
  name: { kind: "text", autoComplete: "name" },
  email: { kind: "email", autoComplete: "email" },
  phone: { kind: "tel", autoComplete: "tel" },
  whatsapp: { kind: "tel", autoComplete: "tel" },
  country: { kind: "text", autoComplete: "country-name" },
  organization: { kind: "text", autoComplete: "organization" },
  subject: { kind: "text" },
  tour: { kind: "text" },
  startDate: { kind: "date" },
  endDate: { kind: "date" },
  travelers: { kind: "number", max: 500 },
  days: { kind: "number", max: 90 },
  pickup: { kind: "text" },
  dropoff: { kind: "text" },
  pickupDate: { kind: "date" },
  pickupTime: { kind: "time" },
  returnDate: { kind: "date" },
  passengers: { kind: "number", max: 500 },
  vehicle: { kind: "select", options: vehicleOptions },
  transport: { kind: "select", options: vehicleOptions },
  direction: { kind: "select", options: ["pickup", "dropoff"] },
  airport: { kind: "select", options: ["ktm", "pkr", "bwa", "other"] },
  destination: { kind: "text" },
  flightNumber: { kind: "text", max: 20 },
  arrivalDate: { kind: "date" },
  arrivalTime: { kind: "time" },
  luggage: { kind: "text" },
  checkIn: { kind: "date" },
  checkOut: { kind: "date" },
  rooms: { kind: "number", max: 200 },
  guests: { kind: "number", max: 500 },
  accommodation: {
    kind: "select",
    options: ["budget", "comfort", "premium", "heritage", "none"],
  },
  travelStyle: {
    kind: "select",
    options: ["culture", "adventure", "family", "pilgrimage", "relaxed"],
  },
  budget: { kind: "number", max: 100_000_000 },
  purpose: { kind: "text" },
  requirements: { kind: "textarea", max: 1000 },
  message: { kind: "textarea", max: 2000 },
} satisfies Record<FieldName, FieldSpec>;

export const getFieldSpec = (name: FieldName): FieldSpec => fieldSpecs[name];

/** Transport choices reuse the vehicle labels. */
export const optionGroup = (name: FieldName) =>
  (name === "transport" ? "vehicle" : name) as OptionGroup;
