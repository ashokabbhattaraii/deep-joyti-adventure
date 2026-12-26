import type { ActivityRecord } from "@/types/content";
import { photos } from "./photos";

/** Prices stay null until an administrator adds verified ones. */
export const activities: ActivityRecord[] = [
  {
    slug: "trekking",
    name: { en: "Trekking", ne: "पदयात्रा" },
    location: {
      en: "Everest, Annapurna, Langtang",
      ne: "सगरमाथा, अन्नपूर्ण, लाङटाङ",
    },
    duration: { en: "5 to 14 days", ne: "५ देखि १४ दिन" },
    difficulty: "moderate",
    priceNpr: null,
    sample: true,
    summary: {
      en: "Walk from village to village and sleep in tea houses. A guide sets the pace and watches how everyone copes with the altitude.",
      ne: "गाउँदेखि गाउँ हिँड्दै टी हाउसमा बास बस्नुहोस्। गाइडले गति मिलाउँछन् र सबैलाई उचाइले कस्तो असर गरेको छ हेर्छन्।",
    },
    goodToKnow: {
      en: [
        "Break in your boots before you travel",
        "Insurance must cover helicopter rescue at your highest altitude",
      ],
      ne: [
        "यात्राअघि नै जुत्ता खुट्टामा बानी पार्नुहोस्",
        "बीमाले तपाईंको अधिकतम उचाइसम्मको हेलिकप्टर उद्धार समेट्नुपर्छ",
      ],
    },
    photo: photos.namche,
  },
  {
    slug: "hiking",
    name: { en: "Day hiking", ne: "एकदिने हाइकिङ" },
    location: {
      en: "Shivapuri, Nagarkot, Sarangkot",
      ne: "शिवपुरी, नगरकोट, सराङकोट",
    },
    duration: { en: "3 to 7 hours", ne: "३ देखि ७ घण्टा" },
    difficulty: "easy",
    priceNpr: null,
    sample: true,
    summary: {
      en: "Ridge walks near Kathmandu and Pokhara, with a hot shower waiting at the end of the day.",
      ne: "काठमाडौं र पोखरा नजिकका डाँडामा हिँडाइ, दिनको अन्त्यमा तातो पानीको नुहाइ।",
    },
    goodToKnow: {
      en: [
        "Bring one litre of water and a sun hat",
        "Trails are slippery from June to August",
      ],
      ne: [
        "एक लिटर पानी र घाम छेक्ने टोपी ल्याउनुहोस्",
        "असारदेखि भदौसम्म बाटो चिप्लो हुन्छ",
      ],
    },
    photo: photos.hiking,
  },
  {
    slug: "rafting",
    name: { en: "Rafting", ne: "र्‍याफ्टिङ" },
    location: {
      en: "Trishuli, Seti, Bhote Koshi",
      ne: "त्रिशूली, सेती, भोटेकोशी",
    },
    duration: { en: "Half day to 3 days", ne: "आधा दिनदेखि ३ दिन" },
    difficulty: "moderate",
    priceNpr: null,
    sample: true,
    summary: {
      en: "The Trishuli runs beside the Kathmandu to Pokhara highway, so a morning on the river can break up the drive.",
      ne: "त्रिशूली काठमाडौं–पोखरा राजमार्गसँगै बग्छ, त्यसैले बिहान र्‍याफ्टिङ गरेर बाँकी यात्रा गर्न सकिन्छ।",
    },
    goodToKnow: {
      en: [
        "Helmets and life jackets are always worn",
        "Bring dry clothes and sandals with straps",
      ],
      ne: [
        "हेल्मेट र लाइफ ज्याकेट अनिवार्य छ",
        "सुख्खा लुगा र फित्ता भएको स्यान्डल ल्याउनुहोस्",
      ],
    },
    photo: photos.rafting,
  },
  {
    slug: "paragliding",
    name: { en: "Paragliding", ne: "प्याराग्लाइडिङ" },
    location: { en: "Sarangkot, Pokhara", ne: "सराङकोट, पोखरा" },
    duration: {
      en: "20 to 60 minutes in the air",
      ne: "२० देखि ६० मिनेट हावामा",
    },
    difficulty: "easy",
    priceNpr: null,
    sample: true,
    summary: {
      en: "Take off from Sarangkot with a tandem pilot, circle with the birds and land beside Phewa Lake.",
      ne: "ट्यान्डम पाइलटसँग सराङकोटबाट उड्नुहोस्, चरासँगै घुम्नुहोस् र फेवाताल छेउमा अवतरण गर्नुहोस्।",
    },
    goodToKnow: {
      en: [
        "Flights depend on the wind and may move to the next day",
        "Wear closed shoes",
      ],
      ne: [
        "उडान हावामा भर पर्छ, अर्को दिन सर्न सक्छ",
        "बन्द जुत्ता लगाउनुहोस्",
      ],
    },
    photo: photos.paragliding,
  },
  {
    slug: "outdoor",
    name: { en: "Outdoor adventure", ne: "साहसिक गतिविधि" },
    location: {
      en: "Pokhara, Kushma, Kathmandu rim",
      ne: "पोखरा, कुश्मा, काठमाडौं वरपर",
    },
    duration: { en: "Half day to 2 days", ne: "आधा दिनदेखि २ दिन" },
    difficulty: "demanding",
    priceNpr: null,
    sample: true,
    summary: {
      en: "Mountain biking, canyoning, zip lines and long suspension bridges, booked with specialist local operators.",
      ne: "माउन्टेन बाइक, क्यान्योनिङ, जिपलाइन र लामा झोलुङ्गे पुल, विशेषज्ञ स्थानीय सञ्चालकमार्फत।",
    },
    goodToKnow: {
      en: [
        "Age and weight limits apply to some activities",
        "Tell us about any medical condition",
      ],
      ne: [
        "केही गतिविधिमा उमेर र तौलको सीमा हुन्छ",
        "स्वास्थ्य समस्या भए अग्रिम जानकारी दिनुहोस्",
      ],
    },
    photo: photos.bridge,
  },
  {
    slug: "nature",
    name: { en: "Nature and wildlife", ne: "प्रकृति र वन्यजन्तु" },
    location: {
      en: "Chitwan, Bardiya, Koshi Tappu",
      ne: "चितवन, बर्दिया, कोशी टप्पु",
    },
    duration: { en: "1 to 4 days", ne: "१ देखि ४ दिन" },
    difficulty: "easy",
    priceNpr: null,
    sample: true,
    summary: {
      en: "Look for rhino, gharial and hundreds of bird species with a naturalist who knows the park.",
      ne: "निकुञ्ज चिनेका प्रकृति गाइडसँग गैंडा, घडियाल गोही र सयौं प्रजातिका चरा खोज्नुहोस्।",
    },
    goodToKnow: {
      en: [
        "Wear green, grey or brown in the park",
        "Sightings are never guaranteed",
      ],
      ne: [
        "निकुञ्जमा हरियो, खैरो वा कलेजी रङ लगाउनुहोस्",
        "जनावर देखिने निश्चितता हुँदैन",
      ],
    },
    photo: photos.chitwanRiver,
  },
  {
    slug: "culture",
    name: { en: "Culture and festivals", ne: "संस्कृति र जात्रा" },
    location: { en: "Kathmandu Valley", ne: "काठमाडौं उपत्यका" },
    duration: { en: "Half day to a week", ne: "आधा दिनदेखि एक साता" },
    priceNpr: null,
    sample: true,
    summary: {
      en: "Plan around Indra Jatra, Tihar or Bisket Jatra, or spend a morning learning pottery and Newari cooking.",
      ne: "इन्द्रजात्रा, तिहार वा बिस्केट जात्राको समय मिलाउनुहोस्, वा एक बिहान माटाका भाँडा र नेवारी खाना बनाउन सिक्नुहोस्।",
    },
    goodToKnow: {
      en: [
        "Festival dates follow the lunar calendar",
        "Dress modestly at temples",
      ],
      ne: [
        "जात्राका मिति चन्द्रपात्रोअनुसार हुन्छन्",
        "मन्दिरमा शालीन पहिरन लगाउनुहोस्",
      ],
    },
    photo: photos.festival,
  },
];
