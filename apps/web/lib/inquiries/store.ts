import "server-only";
import type { Locale } from "@/i18n/config";
import { apiFetch } from "@/lib/api";
import type { InquiryType } from "./forms";
import type { InquiryValues } from "./schema";

export type InquiryStatus = "new" | "contacted" | "booked" | "closed";

export type InquiryRecord = {
  reference: string;
  type: InquiryType;
  status: InquiryStatus;
  locale: Locale;
  values: InquiryValues;
  createdAt: string;
};

/**
 * Persists an inquiry through the NestJS API into PostgreSQL.
 * Returns false if the API is unreachable so the form falls back to WhatsApp/email.
 */
export async function saveInquiry(record: InquiryRecord): Promise<boolean> {
  try {
    await apiFetch<InquiryRecord>("/inquiries", {
      method: "POST",
      body: JSON.stringify(record),
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Lists stored inquiries from the NestJS API for the admin dashboard.
 */
export async function listInquiries(): Promise<InquiryRecord[]> {
  try {
    return await apiFetch<InquiryRecord[]>("/inquiries", { admin: true });
  } catch {
    return [];
  }
}
