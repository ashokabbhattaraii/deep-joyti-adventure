import { site } from "@/content/site";

export const phoneUrl = `tel:${site.phone.replace(/\s/g, "")}`;

export function whatsappUrl(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function emailUrl(options?: { subject?: string; body?: string }) {
  const query = Object.entries(options ?? {})
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
    .join("&");

  return `mailto:${site.email}${query ? `?${query}` : ""}`;
}
