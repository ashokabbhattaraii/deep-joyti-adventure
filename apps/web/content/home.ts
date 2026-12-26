import type { Localized, PhotoRecord } from "@/types/content";
import { photos } from "./photos";

/** Hero photos in the order they play. The first one loads with the page. */
export const heroSlides: { name: Localized; photo: PhotoRecord }[] = [
  {
    name: { en: "Indra Jatra, Kathmandu", ne: "इन्द्रजात्रा, काठमाडौं" },
    photo: photos.indraJatra,
  },
  {
    name: { en: "Phewa Lake, Pokhara", ne: "फेवा ताल, पोखरा" },
    photo: photos.phewa,
  },
  {
    name: { en: "Kagbeni, Mustang", ne: "कागबेनी, मुस्ताङ" },
    photo: photos.kagbeni,
  },
  {
    name: { en: "Rhinos, Chitwan", ne: "गैँडा, चितवन" },
    photo: photos.rhino,
  },
  {
    name: { en: "Everest region", ne: "सगरमाथा क्षेत्र" },
    photo: photos.everestTrail,
  },
];

/** Slugs from content/activities.ts. The first gets the largest tile. */
export const homeActivities = ["paragliding", "rafting", "culture", "nature"];

/** Ids from content/gallery.ts, shown in the two moving strips. */
export const homeGallery = [
  "nyatapola",
  "ama-dablam",
  "red-panda",
  "prayer-wheel",
  "annapurna",
  "masked-dancer",
  "gokyo",
  "jomsom",
  "bridge",
  "pottery",
];
