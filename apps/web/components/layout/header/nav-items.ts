import { routes } from "@/lib/routes";

/** `key` names both the label and the `<key>Hint` line in messages → Nav. */
export type NavLink = {
  key:
    | "nepalTours"
    | "internationalTours"
    | "trekking"
    | "sightseeing"
    | "corporate"
    | "activities"
    | "destinations"
    | "vehicles"
    | "transfers"
    | "hotels"
    | "plan";
  href: string;
};

export type NavItem =
  | { key: "home" | "about" | "gallery" | "contact"; href: string }
  | { key: "tours" | "experiences" | "services"; links: NavLink[] };

export const navItems: NavItem[] = [
  { key: "home", href: routes.home },
  { key: "about", href: routes.about },
  {
    key: "tours",
    links: [
      { key: "nepalTours", href: routes.nepalTours },
      { key: "internationalTours", href: routes.internationalTours },
      { key: "trekking", href: routes.trekking },
      { key: "sightseeing", href: routes.sightseeing },
      { key: "corporate", href: routes.corporate },
    ],
  },
  {
    key: "experiences",
    links: [
      { key: "activities", href: routes.activities },
      { key: "destinations", href: routes.destinations },
    ],
  },
  {
    key: "services",
    links: [
      { key: "vehicles", href: routes.vehicles },
      { key: "transfers", href: routes.transfers },
      { key: "hotels", href: routes.hotels },
      { key: "plan", href: routes.plan },
    ],
  },
  { key: "gallery", href: routes.gallery },
  { key: "contact", href: routes.contact },
];
