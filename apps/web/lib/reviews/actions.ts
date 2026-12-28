"use server";

import { z } from "zod";
import { getApiBaseUrl } from "@/lib/api";

export type ReviewSubmitResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

const reviewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Name is too long."),
  country: z.string().trim().max(80, "Location is too long.").optional(),
  trip: z.string().trim().max(100, "Trip name is too long.").optional(),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z
    .string()
    .trim()
    .min(8, "Please write at least a short sentence (8+ characters).")
    .max(400, "Please keep your review under 400 characters."),
  website: z.string().optional(),
});

export async function submitPublicReviewAction(input: {
  name: string;
  country?: string;
  trip?: string;
  rating: number;
  quote: string;
  website?: string;
}): Promise<ReviewSubmitResult> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your review.",
    };
  }

  try {
    const res = await fetch(`${getApiBaseUrl()}/testimonials/submit`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const msg = Array.isArray(body?.message)
        ? body?.message[0]
        : body?.message;
      return {
        ok: false,
        error: msg ?? "Could not send your review right now. Please try again.",
      };
    }

    return {
      ok: true,
      message:
        "Thank you! Your review was received and will appear here once our team approves it.",
    };
  } catch {
    return {
      ok: false,
      error: "Could not reach the server. Please try again shortly.",
    };
  }
}
