import type { HotelRecord } from "@/types/content";
import { photos } from "./photos";

/*
 * SAMPLE LISTINGS. These describe kinds of stay by area, not real properties.
 * Replace them with partner hotels once agreements and photos are confirmed.
 */
export const hotels: HotelRecord[] = [
  {
    slug: "patan-heritage-house",
    name: { en: "Heritage house stay", ne: "सम्पदा घरको बास" },
    location: { en: "Patan, Kathmandu Valley", ne: "पाटन, काठमाडौं उपत्यका" },
    type: { en: "Heritage guest house", ne: "सम्पदा अतिथि गृह" },
    rooms: {
      en: ["Double", "Twin", "Family attic"],
      ne: ["डबल", "ट्विन", "पारिवारिक कोठा"],
    },
    amenities: {
      en: ["Breakfast", "Wi-Fi", "Courtyard", "Hot water"],
      ne: ["ब्रेकफास्ट", "वाइफाइ", "चोक", "तातो पानी"],
    },
    pricePerNightNpr: 9000,
    sample: true,
    description: {
      en: "Restored brick houses around old courtyards, a short walk from the Durbar Square.",
      ne: "पुराना चोकवरिपरि पुनर्निर्माण गरिएका इँटाका घर, दरबार क्षेत्रबाट पैदल दूरीमा।",
    },
    checkIn: "14:00",
    checkOut: "12:00",
    photo: photos.stayHeritage,
  },
  {
    slug: "pokhara-lakeside",
    name: { en: "Lakeside hotel", ne: "तालकिनारको होटल" },
    location: { en: "Lakeside, Pokhara", ne: "लेकसाइड, पोखरा" },
    type: { en: "Three to four-star hotel", ne: "तीनदेखि चारतारे होटल" },
    rooms: {
      en: ["Standard", "Lake view", "Family"],
      ne: ["साधारण", "ताल देखिने", "पारिवारिक"],
    },
    amenities: {
      en: ["Breakfast", "Wi-Fi", "Garden", "Airport transfer"],
      ne: ["ब्रेकफास्ट", "वाइफाइ", "बगैंचा", "विमानस्थल सेवा"],
    },
    pricePerNightNpr: 8000,
    sample: true,
    description: {
      en: "Close to the boats and cafés, with mountain views on clear mornings.",
      ne: "डुङ्गा घाट र क्याफे नजिक, सफा बिहानीमा हिमालको दृश्यसहित।",
    },
    checkIn: "14:00",
    checkOut: "12:00",
    photo: photos.stayLakeside,
  },
  {
    slug: "sauraha-lodge",
    name: { en: "Garden lodge", ne: "बगैंचा लज" },
    location: { en: "Sauraha, Chitwan", ne: "सौराहा, चितवन" },
    type: { en: "Safari lodge", ne: "सफारी लज" },
    rooms: {
      en: ["Cottage twin", "Cottage double"],
      ne: ["कटेज ट्विन", "कटेज डबल"],
    },
    amenities: {
      en: ["All meals", "Garden", "Safari desk", "Fan or AC"],
      ne: ["सबै खाना", "बगैंचा", "सफारी डेस्क", "पङ्खा वा एसी"],
    },
    pricePerNightNpr: 7500,
    sample: true,
    description: {
      en: "Cottages among trees, a few minutes on foot from the Rapti River.",
      ne: "रूखहरूको बीचमा कटेज, राप्ती नदीबाट केही मिनेटको पैदल दूरीमा।",
    },
    checkIn: "12:00",
    checkOut: "11:00",
    photo: photos.stayLodge,
  },
  {
    slug: "trail-tea-house",
    name: { en: "Mountain tea house", ne: "हिमाली टी हाउस" },
    location: {
      en: "Annapurna and Everest trails",
      ne: "अन्नपूर्ण र सगरमाथा पदमार्ग",
    },
    type: { en: "Trekking lodge", ne: "पदयात्रा लज" },
    rooms: { en: ["Twin", "Dormitory"], ne: ["ट्विन", "डोर्मिटरी"] },
    amenities: {
      en: ["Dining hall with stove", "Meals", "Blankets"],
      ne: ["चुलोसहितको भोजन कक्ष", "खाना", "सिरक"],
    },
    pricePerNightNpr: 1500,
    sample: true,
    description: {
      en: "Family-run lodges on the trail. Rooms are simple, and the dining hall is the warm place to be.",
      ne: "पदमार्गमा परिवारले चलाएका लज। कोठा साधारण हुन्छन्, न्यानो ठाउँ भनेको भोजन कक्ष हो।",
    },
    checkIn: "13:00",
    checkOut: "08:00",
    photo: photos.stayTeaHouse,
  },
];
