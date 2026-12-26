import "server-only";
import type { Locale } from "@/i18n/config";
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
 * Saves an inquiry and reports whether it was stored.
 *
 * There is no database yet, so this returns false, and the form asks the
 * visitor to send the inquiry by WhatsApp or email instead. When Supabase is
 * connected, insert the record here, send the two emails and return true. The
 * form then shows "We have your inquiry" with no other change.
 */
export async function saveInquiry(record: InquiryRecord): Promise<boolean> {
  void record;
  return false;
}

/**
 * Lists stored inquiries for the admin dashboard.
 * Returns an empty list until a database (e.g. Supabase) is connected.
 */
export async function listInquiries(): Promise<InquiryRecord[]> {
  return [];
}
