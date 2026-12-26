/** Business details used across the site. Edit here; nothing is repeated. */
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  name: "Deep Jyoti Adventure Tours and Travels",
  shortName: "Deep Jyoti",
  legalName: "Deep Jyoti Adventure Tours & Travels (P.) Ltd.",
  phone: "+977 9851101812",
  whatsapp: "9779851101812",
  email: "deepjyotiadventure3011@gmail.com",
  map: { latitude: 27.7172, longitude: 85.324 },
  /** Add a profile URL to make its icon appear in the footer and contact page. */
  socials: {
    facebook: null,
    instagram: null,
    youtube: null,
    tripadvisor: null,
  } as Record<SocialNetwork, string | null>,
};

export type SocialNetwork =
  "facebook" | "instagram" | "youtube" | "tripadvisor";
