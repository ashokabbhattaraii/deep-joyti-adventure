import type { VehicleRecord } from "@/types/content";
import { photos } from "./photos";

/** SAMPLE FLEET, ordered by size. Prices are placeholders until confirmed. */
export const vehicles: VehicleRecord[] = [
  {
    slug: "car",
    name: { en: "Car", ne: "कार" },
    passengers: 3,
    luggage: 2,
    pricePerDayNpr: 7000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "City sightseeing and airport runs",
      ne: "सहर भ्रमण र विमानस्थल यात्रा",
    },
    description: {
      en: "A comfortable car for couples and small families on paved roads in the valley.",
      ne: "उपत्यकाका पक्की सडकमा दम्पती र साना परिवारका लागि आरामदायी कार।",
    },
    features: {
      en: ["Air conditioning", "Phone charging", "Driver included"],
      ne: ["एयर कन्डिसन", "फोन चार्जिङ", "चालकसहित"],
    },
    photo: photos.car,
  },
  {
    slug: "suv",
    name: { en: "SUV", ne: "एसयूभी" },
    passengers: 5,
    luggage: 4,
    pricePerDayNpr: 12000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "Pokhara, Chitwan and hill roads",
      ne: "पोखरा, चितवन र पहाडी सडक",
    },
    description: {
      en: "More height and luggage room for long highway days and rougher hill roads.",
      ne: "लामो राजमार्ग र अलि कठिन पहाडी सडकका लागि बढी उचाइ र सामान राख्ने ठाउँ।",
    },
    features: {
      en: ["Air conditioning", "High ground clearance", "Driver included"],
      ne: ["एयर कन्डिसन", "उच्च ग्राउन्ड क्लियरेन्स", "चालकसहित"],
    },
    photo: photos.suv,
  },
  {
    slug: "jeep",
    name: { en: "Jeep and 4WD", ne: "जिप र फोरह्विल" },
    passengers: 7,
    luggage: 5,
    pricePerDayNpr: 15000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "Mustang, Manang and off-road routes",
      ne: "मुस्ताङ, मनाङ र कच्ची बाटो",
    },
    description: {
      en: "Four-wheel drive for mountain tracks where ordinary cars cannot go.",
      ne: "साधारण गाडी नपुग्ने पहाडी बाटोका लागि चारै पाङ्ग्रा चल्ने गाडी।",
    },
    features: {
      en: ["Four-wheel drive", "Roof carrier", "Mountain driver included"],
      ne: [
        "फोरह्विल ड्राइभ",
        "छतमा सामान राख्ने क्यारियर",
        "पहाडी अनुभव भएका चालक",
      ],
    },
    photo: photos.jeep,
  },
  {
    slug: "hiace",
    name: { en: "Toyota Hiace", ne: "टोयोटा हायस" },
    passengers: 13,
    luggage: 12,
    pricePerDayNpr: 16000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "Families and trekking groups",
      ne: "परिवार र पदयात्रा समूह",
    },
    description: {
      en: "The usual choice for groups in Nepal: room to stretch, and bags travel inside.",
      ne: "नेपालमा समूहको रोजाइ: खुट्टा पसार्ने ठाउँ हुन्छ र झोला भित्रै अटाउँछ।",
    },
    features: {
      en: ["Air conditioning", "Reclining seats", "Driver included"],
      ne: ["एयर कन्डिसन", "ढल्किने सिट", "चालकसहित"],
    },
    photo: photos.hiace,
  },
  {
    slug: "minibus",
    name: { en: "Tourist minibus", ne: "पर्यटक मिनिबस" },
    passengers: 22,
    luggage: 20,
    pricePerDayNpr: 22000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "Study tours and office trips",
      ne: "शैक्षिक भ्रमण र कार्यालय यात्रा",
    },
    description: {
      en: "One vehicle for a whole class or team, with a helper as well as a driver.",
      ne: "पूरै कक्षा वा टोलीका लागि एउटै गाडी, चालकसँगै सहायक पनि।",
    },
    features: {
      en: ["Air conditioning", "Microphone", "Driver and helper included"],
      ne: ["एयर कन्डिसन", "माइक्रोफोन", "चालक र सहायकसहित"],
    },
    photo: photos.minibus,
  },
  {
    slug: "bus",
    name: { en: "Tourist bus", ne: "पर्यटक बस" },
    passengers: 35,
    luggage: 35,
    pricePerDayNpr: 30000,
    sample: true,
    availability: "onRequest",
    bestFor: {
      en: "Weddings, events and large groups",
      ne: "विवाह, कार्यक्रम र ठूला समूह",
    },
    description: {
      en: "Full-size bus for conferences, weddings and pilgrim groups across the country.",
      ne: "सम्मेलन, विवाह र तीर्थयात्री समूहका लागि देशभरि चल्ने पूर्ण आकारको बस।",
    },
    features: {
      en: [
        "Air conditioning",
        "Under-floor luggage hold",
        "Driver and helper included",
      ],
      ne: ["एयर कन्डिसन", "तल्लो सामान कक्ष", "चालक र सहायकसहित"],
    },
    photo: photos.bus,
  },
];
