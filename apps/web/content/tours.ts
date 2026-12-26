import type { Localized, TourRecord } from "@/types/content";
import { photos } from "./photos";

/*
 * SAMPLE CATALOGUE. Itineraries follow well-known routes, but prices, group
 * sizes and inclusions are placeholders. Every record keeps `sample: true`, so
 * the site labels it, until an administrator confirms the real details.
 */

const included: Record<"tour" | "trek", Localized<string[]>> = {
  tour: {
    en: [
      "Airport pick-up and drop-off",
      "Hotel with breakfast",
      "Private vehicle with driver",
      "Local guide on sightseeing days",
    ],
    ne: [
      "विमानस्थलबाट लिने र पुर्‍याउने सेवा",
      "ब्रेकफास्टसहित होटल",
      "चालकसहित निजी सवारी",
      "भ्रमणका दिन स्थानीय गाइड",
    ],
  },
  trek: {
    en: [
      "Licensed trekking guide",
      "Tea house rooms on the trail",
      "Trekking permits",
      "Transport to and from the trailhead",
    ],
    ne: [
      "अनुमतिप्राप्त पदयात्रा गाइड",
      "पदमार्गमा टी हाउसको बास",
      "पदयात्रा अनुमतिपत्र",
      "पदमार्ग सुरु हुने ठाउँसम्म यातायात",
    ],
  },
};

const excluded: Localized<string[]> = {
  en: [
    "International flights and visa fees",
    "Travel insurance",
    "Lunch and dinner unless listed",
    "Personal expenses and tips",
  ],
  ne: [
    "अन्तर्राष्ट्रिय उडान र भिसा शुल्क",
    "यात्रा बीमा",
    "उल्लेख नगरिएको दिउँसो र बेलुकाको खाना",
    "व्यक्तिगत खर्च र टिप्स",
  ],
};

const stay = {
  hotel: {
    en: "Three-star hotels in twin or double rooms. Upgrades on request.",
    ne: "ट्विन वा डबल कोठा भएका तीनतारे होटल। अनुरोधमा स्तरवृद्धि गर्न सकिन्छ।",
  },
  teaHouse: {
    en: "Simple tea houses on the trail, with a hotel before and after the trek.",
    ne: "पदमार्गमा साधारण टी हाउस, पदयात्राअघि र पछि होटल।",
  },
  none: { en: "No overnight stay.", ne: "रात बिताउनु पर्दैन।" },
} satisfies Record<string, Localized>;

const travel = {
  private: {
    en: "Private car, SUV or Hiace, chosen for your group size.",
    ne: "समूहको आकार हेरी निजी कार, एसयूभी वा हायस।",
  },
  jeep: {
    en: "4WD jeep with an experienced mountain driver.",
    ne: "पहाडी बाटोमा अनुभवी चालकसहित फोरह्विल जिप।",
  },
  flight: {
    en: "Return economy flights are quoted separately at the current fare.",
    ne: "आउजाउको इकोनोमी उडान हालको भाडाअनुसार छुट्टै कोटेसनमा राखिन्छ।",
  },
} satisfies Record<string, Localized>;

const season = {
  trek: {
    en: "March to May, October to November",
    ne: "चैत–जेठ, असोज–मंसिर",
  },
  dry: { en: "October to April", ne: "असोज–वैशाख" },
  all: {
    en: "All year, on the dates you choose",
    ne: "वर्षभरि, तपाईंले रोजेको मितिमा",
  },
} satisfies Record<string, Localized>;

const sampleDefaults = {
  sample: true,
  featured: false,
  excluded,
  groupSize: { min: 2, max: 12 },
};

export const tours: TourRecord[] = [
  {
    ...sampleDefaults,
    slug: "kathmandu-chitwan-pokhara",
    category: "nepal",
    destinations: ["kathmandu", "chitwan", "pokhara"],
    place: { en: "Kathmandu, Chitwan, Pokhara", ne: "काठमाडौं, चितवन, पोखरा" },
    title: { en: "Nepal in Eight Days", ne: "आठ दिनमा नेपाल" },
    summary: {
      en: "Temple squares, a jungle safari and a lakeside finish under the Annapurnas.",
      ne: "मन्दिरका चोक, जङ्गल सफारी र अन्नपूर्णको काखमा तालकिनारको बास।",
    },
    description: {
      en: "The classic first visit to Nepal. You see the royal squares of the valley, spend two nights beside Chitwan National Park, then slow down in Pokhara. Drives are broken into half days, so there is time for each place.",
      ne: "नेपालको पहिलो यात्राका लागि सबैभन्दा उपयुक्त मार्ग। उपत्यकाका दरबार क्षेत्र हेरेर चितवन राष्ट्रिय निकुञ्ज नजिक दुई रात बिताइन्छ, अनि पोखरामा आराम गरिन्छ। सडक यात्रा आधा–आधा दिनमा बाँडिएकाले हरेक ठाउँका लागि समय पुग्छ।",
    },
    days: 8,
    priceNpr: 95000,
    featured: true,
    season: season.dry,
    highlights: {
      en: [
        "Three Durbar Squares of the Kathmandu Valley",
        "Jeep safari in Chitwan National Park",
        "Sunrise over the Annapurnas from Sarangkot",
        "Boat ride on Phewa Lake",
      ],
      ne: [
        "काठमाडौं उपत्यकाका तीन दरबार क्षेत्र",
        "चितवन राष्ट्रिय निकुञ्जमा जिप सफारी",
        "सराङकोटबाट अन्नपूर्णमाथि सूर्योदय",
        "फेवातालमा डुङ्गा सयर",
      ],
    },
    included: included.tour,
    itinerary: [
      { day: "1", title: { en: "Arrive in Kathmandu", ne: "काठमाडौं आगमन" } },
      {
        day: "2",
        title: {
          en: "Swayambhunath, Kathmandu Durbar Square and Patan",
          ne: "स्वयम्भूनाथ, काठमाडौं दरबार क्षेत्र र पाटन",
        },
      },
      {
        day: "3",
        title: {
          en: "Drive to Chitwan, evening Tharu dance",
          ne: "चितवन प्रस्थान, साँझ थारू नाच",
        },
      },
      {
        day: "4",
        title: {
          en: "Jeep safari and canoe ride",
          ne: "जिप सफारी र डुङ्गा सयर",
        },
      },
      {
        day: "5",
        title: {
          en: "Drive to Pokhara, evening at Lakeside",
          ne: "पोखरा प्रस्थान, साँझ लेकसाइडमा",
        },
      },
      {
        day: "6",
        title: {
          en: "Sarangkot sunrise, Phewa Lake and Peace Pagoda",
          ne: "सराङकोट सूर्योदय, फेवाताल र शान्ति स्तूप",
        },
      },
      {
        day: "7",
        title: {
          en: "Return to Kathmandu, evening at Boudhanath",
          ne: "काठमाडौं फिर्ती, साँझ बौद्धनाथमा",
        },
      },
      { day: "8", title: { en: "Departure", ne: "प्रस्थान" } },
    ],
    accommodation: stay.hotel,
    transport: travel.private,
    photo: photos.phewa,
    gallery: [photos.phewa, photos.rhino, photos.boudhanath],
  },
  {
    ...sampleDefaults,
    slug: "kathmandu-valley-heritage",
    category: "nepal",
    destinations: ["kathmandu"],
    place: { en: "Kathmandu Valley", ne: "काठमाडौं उपत्यका" },
    title: { en: "Royal Cities of the Valley", ne: "उपत्यकाका राजसी सहर" },
    summary: {
      en: "Four unhurried days among the courtyards, stupas and workshops of three old kingdoms.",
      ne: "तीन पुराना राज्यका चोक, स्तूप र कार्यशालामा चार फुर्सदिला दिन।",
    },
    description: {
      en: "Kathmandu, Patan and Bhaktapur were rival kingdoms, and each tried to build the finest square. This route gives each city its own day, with time to meet wood carvers and potters at work.",
      ne: "काठमाडौं, पाटन र भक्तपुर कुनै बेला प्रतिस्पर्धी राज्य थिए, र हरेकले सबैभन्दा सुन्दर दरबार क्षेत्र बनाउन खोजे। यो यात्रामा हरेक सहरलाई छुट्टै दिन दिइन्छ, काष्ठकार र कुमालेको काम हेर्ने समय पनि मिल्छ।",
    },
    days: 4,
    priceNpr: 42000,
    featured: true,
    season: season.all,
    highlights: {
      en: [
        "A full day in Bhaktapur",
        "Patan Museum and metalwork lanes",
        "Evening prayers at Boudhanath",
      ],
      ne: [
        "भक्तपुरमा पूरा एक दिन",
        "पाटन सङ्ग्रहालय र धातुकलाका गल्ली",
        "बौद्धनाथमा साँझको प्रार्थना",
      ],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Arrive, evening at Boudhanath",
          ne: "आगमन, साँझ बौद्धनाथमा",
        },
      },
      {
        day: "2",
        title: {
          en: "Kathmandu Durbar Square, Swayambhunath and Patan",
          ne: "काठमाडौं दरबार क्षेत्र, स्वयम्भूनाथ र पाटन",
        },
      },
      {
        day: "3",
        title: {
          en: "Bhaktapur, potters' square and Nyatapola",
          ne: "भक्तपुर, कुमाले टोल र न्यातपोल",
        },
      },
      {
        day: "4",
        title: {
          en: "Pashupatinath, then departure",
          ne: "पशुपतिनाथ, त्यसपछि प्रस्थान",
        },
      },
    ],
    accommodation: stay.hotel,
    transport: travel.private,
    photo: photos.bhaktapur,
    gallery: [photos.bhaktapur, photos.patan, photos.kathmanduDurbar],
  },
  {
    ...sampleDefaults,
    slug: "lumbini-pilgrimage",
    category: "nepal",
    destinations: ["lumbini"],
    place: { en: "Lumbini", ne: "लुम्बिनी" },
    title: { en: "Lumbini Pilgrimage", ne: "लुम्बिनी तीर्थयात्रा" },
    summary: {
      en: "Three quiet days at the birthplace of the Buddha and the ruins of Kapilavastu.",
      ne: "बुद्धको जन्मस्थल र कपिलवस्तुका भग्नावशेषमा तीन शान्त दिन।",
    },
    description: {
      en: "Visit the Maya Devi Temple before the day visitors arrive, cycle through the monastic zone, and continue to Tilaurakot, widely held to be the palace site where Siddhartha grew up.",
      ne: "भीड हुनुअघि नै मायादेवी मन्दिर दर्शन गर्नुहोस्, साइकलमा विहार क्षेत्र घुम्नुहोस्, अनि सिद्धार्थ हुर्किएको दरबार मानिने तिलौराकोट पुग्नुहोस्।",
    },
    days: 3,
    priceNpr: 28000,
    season: season.dry,
    highlights: {
      en: [
        "Early visit to Maya Devi Temple",
        "Monastic zone by bicycle",
        "Tilaurakot archaeological site",
      ],
      ne: [
        "बिहानै मायादेवी मन्दिर दर्शन",
        "साइकलमा विहार क्षेत्र",
        "तिलौराकोट पुरातात्त्विक स्थल",
      ],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Travel to Lumbini, evening lamp lighting",
          ne: "लुम्बिनी आगमन, साँझ दीप प्रज्वलन",
        },
      },
      {
        day: "2",
        title: {
          en: "Sacred Garden and monastic zone",
          ne: "पवित्र उद्यान र विहार क्षेत्र",
        },
      },
      {
        day: "3",
        title: {
          en: "Tilaurakot, then return",
          ne: "तिलौराकोट, त्यसपछि फिर्ती",
        },
      },
    ],
    accommodation: stay.hotel,
    transport: travel.private,
    photo: photos.lumbini,
    gallery: [photos.lumbini, photos.lumbiniMonastery],
  },
  {
    ...sampleDefaults,
    slug: "muktinath-mustang-jeep",
    category: "nepal",
    destinations: ["mustang", "pokhara"],
    place: {
      en: "Pokhara, Kagbeni, Muktinath",
      ne: "पोखरा, कागबेनी, मुक्तिनाथ",
    },
    title: { en: "Muktinath by Jeep", ne: "जिपमा मुक्तिनाथ" },
    summary: {
      en: "Up the Kali Gandaki valley by 4WD to a temple sacred to Hindus and Buddhists alike.",
      ne: "कालीगण्डकीको बाटो हुँदै हिन्दू र बौद्ध दुवैको पवित्र मन्दिरसम्म फोरह्विल यात्रा।",
    },
    description: {
      en: "In one drive the scenery turns from green hills to bare desert. Nights at Tatopani and Kagbeni help you gain height gradually before Muktinath at about 3,760 m.",
      ne: "एउटै यात्रामा हरिया पहाडबाट उजाड मरुभूमिसम्मको दृश्य देखिन्छ। करिब ३,७६० मिटरको मुक्तिनाथ पुग्नुअघि तातोपानी र कागबेनीमा बास बस्दा उचाइमा बिस्तारै बानी पर्न सजिलो हुन्छ।",
    },
    days: 5,
    priceNpr: 62000,
    featured: true,
    season: { en: "March to November", ne: "चैत–मंसिर" },
    highlights: {
      en: [
        "Muktinath temple and its 108 water spouts",
        "Hot springs at Tatopani",
        "Kagbeni, gateway to Upper Mustang",
      ],
      ne: [
        "मुक्तिनाथ मन्दिर र १०८ धारा",
        "तातोपानीको तातो कुण्ड",
        "उपल्लो मुस्ताङको प्रवेशद्वार कागबेनी",
      ],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: { en: "Pokhara to Tatopani", ne: "पोखरादेखि तातोपानी" },
        altitude: 1190,
      },
      {
        day: "2",
        title: {
          en: "Marpha and Jomsom to Kagbeni",
          ne: "मार्फा र जोमसोम हुँदै कागबेनी",
        },
        altitude: 2810,
      },
      {
        day: "3",
        title: {
          en: "Muktinath, night at Ranipauwa",
          ne: "मुक्तिनाथ, रानीपौवामा बास",
        },
        altitude: 3710,
      },
      {
        day: "4",
        title: { en: "Down to Tatopani", ne: "तातोपानी फिर्ती" },
        altitude: 1190,
      },
      {
        day: "5",
        title: { en: "Return to Pokhara", ne: "पोखरा फिर्ती" },
        altitude: 822,
      },
    ],
    accommodation: stay.hotel,
    transport: travel.jeep,
    photo: photos.kagbeni,
    gallery: [photos.kagbeni, photos.mustang],
  },
  {
    ...sampleDefaults,
    slug: "everest-base-camp-trek",
    category: "trekking",
    destinations: ["everest"],
    place: { en: "Everest region", ne: "सगरमाथा क्षेत्र" },
    title: { en: "Everest Base Camp Trek", ne: "सगरमाथा आधार शिविर पदयात्रा" },
    summary: {
      en: "Twelve days on Sherpa trails to 5,364 m, with two rest days to adjust to the height.",
      ne: "उचाइमा बानी पर्न दुई विश्राम दिनसहित शेर्पा बाटोमा बाह्र दिन, ५,३६४ मिटरसम्म।",
    },
    description: {
      en: "The trail climbs through Namche Bazaar, Tengboche and Dingboche to the foot of the Khumbu Icefall. The days are not long, but the altitude is demanding. You should be able to walk six hours a day for a week.",
      ne: "नाम्चे बजार, तेङ्बोचे र दिङ्बोचे हुँदै बाटो खुम्बु हिमप्रपातको फेदसम्म पुग्छ। दैनिक हिँडाइ लामो हुँदैन, तर उचाइ चुनौतीपूर्ण छ। लगातार एक साता दिनको छ घण्टा हिँड्न सक्ने क्षमता चाहिन्छ।",
    },
    days: 12,
    priceNpr: 165000,
    featured: true,
    difficulty: "demanding",
    season: season.trek,
    highlights: {
      en: [
        "Stand at Everest Base Camp",
        "Two nights in Namche Bazaar",
        "Tengboche Monastery",
        "Views of Ama Dablam, Lhotse and Nuptse",
      ],
      ne: [
        "सगरमाथा आधार शिविरमा पाइला",
        "नाम्चे बजारमा दुई रात",
        "तेङ्बोचे गुम्बा",
        "आमादब्लम, ल्होत्से र नुप्से दृश्य",
      ],
    },
    included: included.trek,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Fly to Lukla, walk to Phakding",
          ne: "लुक्ला उडान, फाक्दिङसम्म पैदल",
        },
        altitude: 2610,
      },
      {
        day: "2",
        title: { en: "Climb to Namche Bazaar", ne: "नाम्चे बजारसम्म उकालो" },
        altitude: 3440,
      },
      {
        day: "3",
        title: { en: "Rest day at Namche", ne: "नाम्चेमा विश्राम" },
        detail: {
          en: "Short walk up to Khumjung or the Everest View ridge, then back down to sleep.",
          ne: "खुम्जुङ वा एभरेस्ट भ्यु डाँडासम्म छोटो उकालो, त्यसपछि सुत्न तल फिर्ता।",
        },
        altitude: 3440,
      },
      {
        day: "4",
        title: { en: "Tengboche Monastery", ne: "तेङ्बोचे गुम्बा" },
        altitude: 3860,
      },
      { day: "5", title: { en: "Dingboche", ne: "दिङ्बोचे" }, altitude: 4410 },
      {
        day: "6",
        title: { en: "Rest day at Dingboche", ne: "दिङ्बोचेमा विश्राम" },
        altitude: 4410,
      },
      { day: "7", title: { en: "Lobuche", ne: "लोबुचे" }, altitude: 4940 },
      {
        day: "8",
        title: {
          en: "Everest Base Camp, night at Gorak Shep",
          ne: "सगरमाथा आधार शिविर, गोरक्षेपमा बास",
        },
        detail: {
          en: "Base camp stands at 5,364 m. You return to Gorak Shep to sleep.",
          ne: "आधार शिविर ५,३६४ मिटरमा छ। सुत्न गोरक्षेप फर्किइन्छ।",
        },
        altitude: 5164,
      },
      {
        day: "9",
        title: { en: "Down to Pheriche", ne: "फेरिचेसम्म ओरालो" },
        altitude: 4370,
      },
      {
        day: "10",
        title: { en: "Down to Namche", ne: "नाम्चेसम्म ओरालो" },
        altitude: 3440,
      },
      {
        day: "11",
        title: { en: "Down to Lukla", ne: "लुक्लासम्म ओरालो" },
        altitude: 2860,
      },
      {
        day: "12",
        title: { en: "Fly back to Kathmandu", ne: "काठमाडौं फिर्ती उडान" },
        altitude: 1400,
      },
    ],
    accommodation: stay.teaHouse,
    transport: travel.flight,
    photo: photos.everestTrail,
    gallery: [photos.everestTrail, photos.amaDablam, photos.namche],
  },
  {
    ...sampleDefaults,
    slug: "annapurna-base-camp-trek",
    category: "trekking",
    destinations: ["annapurna", "pokhara"],
    place: { en: "Annapurna region", ne: "अन्नपूर्ण क्षेत्र" },
    title: {
      en: "Annapurna Base Camp Trek",
      ne: "अन्नपूर्ण आधार शिविर पदयात्रा",
    },
    summary: {
      en: "From rice terraces to a glacial bowl at 4,130 m, with peaks on every side.",
      ne: "धानका गह्राबाट ४,१३० मिटरको हिमाली कचौरासम्म, चारैतिर हिमाल।",
    },
    description: {
      en: "The route starts in Gurung villages, crosses forest and bamboo, and ends inside the Annapurna Sanctuary. It stays lower than the Everest trek, which makes it a good first high trek.",
      ne: "गुरुङ गाउँबाट सुरु भएर वन र निगालोको झाडी हुँदै बाटो अन्नपूर्ण अभयारण्यभित्र टुङ्गिन्छ। सगरमाथा पदयात्राभन्दा कम उचाइ भएकाले पहिलो उच्च पदयात्राका लागि यो राम्रो छनोट हो।",
    },
    days: 9,
    priceNpr: 88000,
    difficulty: "moderate",
    season: season.trek,
    highlights: {
      en: [
        "Sunrise at Annapurna Base Camp",
        "Machapuchare seen from its own foot",
        "Hot springs at Jhinu Danda",
      ],
      ne: [
        "अन्नपूर्ण आधार शिविरमा सूर्योदय",
        "फेदैबाट देखिने माछापुच्छ्रे",
        "झिनुडाँडाको तातोपानी",
      ],
    },
    included: included.trek,
    itinerary: [
      {
        day: "1",
        title: { en: "Pokhara to Ghandruk", ne: "पोखरादेखि घान्द्रुक" },
        altitude: 1940,
      },
      { day: "2", title: { en: "Chhomrong", ne: "छोम्रोङ" }, altitude: 2170 },
      { day: "3", title: { en: "Bamboo", ne: "बाम्बु" }, altitude: 2310 },
      { day: "4", title: { en: "Deurali", ne: "देउराली" }, altitude: 3230 },
      {
        day: "5",
        title: { en: "Annapurna Base Camp", ne: "अन्नपूर्ण आधार शिविर" },
        altitude: 4130,
      },
      {
        day: "6",
        title: {
          en: "Sunrise, then down to Bamboo",
          ne: "सूर्योदयपछि बाम्बु झर्ने",
        },
        altitude: 2310,
      },
      {
        day: "7",
        title: { en: "Jhinu Danda hot springs", ne: "झिनुडाँडाको तातोपानी" },
        altitude: 1780,
      },
      {
        day: "8",
        title: { en: "Return to Pokhara", ne: "पोखरा फिर्ती" },
        altitude: 822,
      },
      {
        day: "9",
        title: { en: "Spare day in Pokhara", ne: "पोखरामा अतिरिक्त दिन" },
        altitude: 822,
      },
    ],
    accommodation: stay.teaHouse,
    transport: travel.private,
    photo: photos.annapurna,
    gallery: [photos.annapurna, photos.machapuchare],
  },
  {
    ...sampleDefaults,
    slug: "ghorepani-poon-hill-trek",
    category: "trekking",
    destinations: ["annapurna", "pokhara"],
    place: { en: "Annapurna region", ne: "अन्नपूर्ण क्षेत्र" },
    title: {
      en: "Ghorepani and Poon Hill Trek",
      ne: "घोरेपानी–पुनहिल पदयात्रा",
    },
    summary: {
      en: "Five days, one early alarm, and sunrise over Dhaulagiri and Annapurna South.",
      ne: "पाँच दिन, एक बिहानको सबेरै उठाइ, र धौलागिरि तथा अन्नपूर्ण दक्षिणमाथि सूर्योदय।",
    },
    description: {
      en: "A short trek with a big view. Rhododendrons colour the forest from March to April. Suitable for active families and for travellers with one free week.",
      ne: "छोटो पदयात्रा, तर विशाल दृश्य। फागुनदेखि चैतसम्म गुराँसले वन रङ्गिन्छ। सक्रिय परिवार र एक साता समय भएका यात्रुका लागि उपयुक्त।",
    },
    days: 5,
    priceNpr: 45000,
    difficulty: "easy",
    season: season.trek,
    highlights: {
      en: [
        "Sunrise from Poon Hill at 3,210 m",
        "Rhododendron forest",
        "Gurung village of Ghandruk",
      ],
      ne: [
        "३,२१० मिटरको पुनहिलबाट सूर्योदय",
        "गुराँसको वन",
        "गुरुङ गाउँ घान्द्रुक",
      ],
    },
    included: included.trek,
    itinerary: [
      {
        day: "1",
        title: { en: "Pokhara to Ulleri", ne: "पोखरादेखि उल्लेरी" },
        altitude: 1960,
      },
      { day: "2", title: { en: "Ghorepani", ne: "घोरेपानी" }, altitude: 2860 },
      {
        day: "3",
        title: {
          en: "Poon Hill sunrise, then Tadapani",
          ne: "पुनहिल सूर्योदय, त्यसपछि ताडापानी",
        },
        altitude: 2630,
      },
      { day: "4", title: { en: "Ghandruk", ne: "घान्द्रुक" }, altitude: 1940 },
      {
        day: "5",
        title: { en: "Return to Pokhara", ne: "पोखरा फिर्ती" },
        altitude: 822,
      },
    ],
    accommodation: stay.teaHouse,
    transport: travel.private,
    photo: photos.poonHill,
    gallery: [photos.poonHill, photos.annapurna],
  },
  {
    ...sampleDefaults,
    slug: "langtang-valley-trek",
    category: "trekking",
    destinations: [],
    place: { en: "Langtang", ne: "लाङटाङ" },
    title: { en: "Langtang Valley Trek", ne: "लाङटाङ उपत्यका पदयात्रा" },
    summary: {
      en: "The closest high valley to Kathmandu, with Tamang villages and no flight needed.",
      ne: "काठमाडौंबाट सबैभन्दा नजिकको उच्च उपत्यका, तामाङ गाउँ र उडान नचाहिने यात्रा।",
    },
    description: {
      en: "A day's drive brings you to Syabrubesi, and three days on foot to Kyanjin Gompa. The valley was rebuilt after the 2015 earthquake, and staying here supports the families who came back.",
      ne: "एक दिनको सडक यात्राले स्याफ्रुबेंसी र तीन दिनको हिँडाइले क्यान्जिन गुम्बा पुर्‍याउँछ। २०७२ को भूकम्पपछि यो उपत्यका पुनर्निर्माण भयो, र यहाँ बास बस्दा फर्किएका परिवारलाई सघाउ पुग्छ।",
    },
    days: 7,
    priceNpr: 58000,
    difficulty: "moderate",
    season: season.trek,
    highlights: {
      en: [
        "Kyanjin Gompa at 3,870 m",
        "Tamang culture and food",
        "No domestic flight",
      ],
      ne: [
        "३,८७० मिटरको क्यान्जिन गुम्बा",
        "तामाङ संस्कृति र खाना",
        "आन्तरिक उडान आवश्यक छैन",
      ],
    },
    included: included.trek,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Drive to Syabrubesi",
          ne: "स्याफ्रुबेंसीसम्म सडक यात्रा",
        },
        altitude: 1550,
      },
      {
        day: "2",
        title: { en: "Lama Hotel", ne: "लामा होटल" },
        altitude: 2470,
      },
      {
        day: "3",
        title: { en: "Langtang village", ne: "लाङटाङ गाउँ" },
        altitude: 3430,
      },
      {
        day: "4",
        title: { en: "Kyanjin Gompa", ne: "क्यान्जिन गुम्बा" },
        altitude: 3870,
      },
      {
        day: "5",
        title: { en: "Down to Lama Hotel", ne: "लामा होटलसम्म ओरालो" },
        altitude: 2470,
      },
      {
        day: "6",
        title: { en: "Down to Syabrubesi", ne: "स्याफ्रुबेंसीसम्म ओरालो" },
        altitude: 1550,
      },
      {
        day: "7",
        title: { en: "Drive to Kathmandu", ne: "काठमाडौं फिर्ती" },
        altitude: 1400,
      },
    ],
    accommodation: stay.teaHouse,
    transport: travel.private,
    photo: photos.langtang,
    gallery: [photos.langtang],
  },
  {
    ...sampleDefaults,
    slug: "kathmandu-day-tour",
    category: "sightseeing",
    destinations: ["kathmandu"],
    place: { en: "Kathmandu", ne: "काठमाडौं" },
    title: { en: "Kathmandu in a Day", ne: "एक दिनमा काठमाडौं" },
    summary: {
      en: "Two stupas, a riverside temple and the old palace square, with a car and guide.",
      ne: "दुई स्तूप, नदीकिनारको मन्दिर र पुरानो दरबार क्षेत्र, गाडी र गाइडसहित।",
    },
    description: {
      en: "A full day that fits a stopover or a first day in Nepal. Your driver collects you from your hotel and the order of stops changes with the traffic.",
      ne: "ट्रान्जिट वा नेपालको पहिलो दिनका लागि उपयुक्त पूरा दिनको भ्रमण। चालकले होटलबाटै लिन्छन्, र ट्राफिकअनुसार घुम्ने क्रम मिलाइन्छ।",
    },
    days: 1,
    priceNpr: 9500,
    season: season.all,
    highlights: {
      en: [
        "Swayambhunath",
        "Kathmandu Durbar Square",
        "Pashupatinath",
        "Boudhanath",
      ],
      ne: ["स्वयम्भूनाथ", "काठमाडौं दरबार क्षेत्र", "पशुपतिनाथ", "बौद्धनाथ"],
    },
    included: {
      en: [
        "Hotel pick-up and drop-off",
        "Private car with driver",
        "Local guide",
      ],
      ne: [
        "होटलबाट लिने र पुर्‍याउने सेवा",
        "चालकसहित निजी कार",
        "स्थानीय गाइड",
      ],
    },
    excluded: {
      en: ["Entry fees", "Lunch", "Tips"],
      ne: ["प्रवेश शुल्क", "दिउँसोको खाना", "टिप्स"],
    },
    itinerary: [
      {
        day: "1",
        title: {
          en: "Swayambhunath, Durbar Square, Pashupatinath, Boudhanath",
          ne: "स्वयम्भूनाथ, दरबार क्षेत्र, पशुपतिनाथ, बौद्धनाथ",
        },
        detail: {
          en: "Start at 8:30, finish at Boudhanath around sunset.",
          ne: "बिहान ८:३० मा सुरु, सूर्यास्ततिर बौद्धनाथमा समापन।",
        },
      },
    ],
    accommodation: stay.none,
    transport: travel.private,
    photo: photos.swayambhu,
    gallery: [photos.swayambhu, photos.kathmanduDurbar, photos.boudhanath],
  },
  {
    ...sampleDefaults,
    slug: "pokhara-day-tour",
    category: "sightseeing",
    destinations: ["pokhara"],
    place: { en: "Pokhara", ne: "पोखरा" },
    title: { en: "Pokhara, Lake to Ridge", ne: "पोखरा, तालदेखि डाँडासम्म" },
    summary: {
      en: "Sunrise from Sarangkot, a boat to Tal Barahi and the walk up to the Peace Pagoda.",
      ne: "सराङकोटबाट सूर्योदय, डुङ्गामा तालबाराही र शान्ति स्तूपसम्मको उकालो।",
    },
    description: {
      en: "The day starts in the dark and ends by the water. The morning is best for mountains, so the high viewpoints come first.",
      ne: "यो दिन अँध्यारोमै सुरु भएर तालकिनारमा टुङ्गिन्छ। हिमाल बिहान राम्रो देखिने भएकाले अग्ला दृश्यस्थल पहिले राखिन्छ।",
    },
    days: 1,
    priceNpr: 8500,
    season: season.dry,
    highlights: {
      en: [
        "Sarangkot sunrise",
        "Phewa Lake by boat",
        "World Peace Pagoda",
        "Devi's Fall",
      ],
      ne: [
        "सराङकोट सूर्योदय",
        "डुङ्गामा फेवाताल",
        "विश्व शान्ति स्तूप",
        "डेभिड फल्स",
      ],
    },
    included: {
      en: [
        "Hotel pick-up and drop-off",
        "Private car with driver",
        "One-hour boat hire",
      ],
      ne: [
        "होटलबाट लिने र पुर्‍याउने सेवा",
        "चालकसहित निजी कार",
        "एक घण्टाको डुङ्गा भाडा",
      ],
    },
    excluded: {
      en: ["Entry fees", "Meals", "Tips"],
      ne: ["प्रवेश शुल्क", "खाना", "टिप्स"],
    },
    itinerary: [
      {
        day: "1",
        title: {
          en: "Sarangkot, Phewa Lake, Peace Pagoda, Devi's Fall",
          ne: "सराङकोट, फेवाताल, शान्ति स्तूप, डेभिड फल्स",
        },
      },
    ],
    accommodation: stay.none,
    transport: travel.private,
    photo: photos.machapuchare,
    gallery: [photos.machapuchare, photos.phewa],
  },
  {
    ...sampleDefaults,
    slug: "chitwan-safari",
    category: "sightseeing",
    destinations: ["chitwan"],
    place: { en: "Chitwan", ne: "चितवन" },
    title: { en: "Chitwan Safari", ne: "चितवन सफारी" },
    summary: {
      en: "Two nights at Sauraha with a jeep safari, canoe ride and Tharu village walk.",
      ne: "सौराहामा दुई रात, जिप सफारी, डुङ्गा सयर र थारू गाउँ भ्रमण।",
    },
    description: {
      en: "Licensed naturalists lead every trip into the park. You are likely to see rhino, deer and crocodile, plus some of the park's many bird species.",
      ne: "निकुञ्जभित्रका सबै भ्रमण अनुमतिप्राप्त प्रकृति गाइडले नेतृत्व गर्छन्। गैंडा, मृग, गोही र धेरै प्रजातिका चरा देखिने सम्भावना हुन्छ।",
    },
    days: 3,
    priceNpr: 26000,
    season: season.dry,
    highlights: {
      en: ["Half-day jeep safari", "Rapti River by canoe", "Tharu stick dance"],
      ne: ["आधा दिनको जिप सफारी", "डुङ्गामा राप्ती नदी", "थारू लाठी नाच"],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Arrive, Tharu village and sunset",
          ne: "आगमन, थारू गाउँ र सूर्यास्त",
        },
      },
      {
        day: "2",
        title: {
          en: "Canoe, jungle walk and jeep safari",
          ne: "डुङ्गा, जङ्गल पदयात्रा र जिप सफारी",
        },
      },
      {
        day: "3",
        title: {
          en: "Bird walk, then departure",
          ne: "चरा अवलोकन, त्यसपछि प्रस्थान",
        },
      },
    ],
    accommodation: {
      en: "Garden lodge at Sauraha, a short walk from the river.",
      ne: "नदीबाट नजिकै सौराहाको बगैंचासहितको लज।",
    },
    transport: travel.private,
    photo: photos.rhino,
    gallery: [photos.rhino, photos.chitwanRiver],
  },
  {
    ...sampleDefaults,
    slug: "bhutan-paro-thimphu",
    category: "international",
    destinations: [],
    place: { en: "Bhutan", ne: "भुटान" },
    title: { en: "Bhutan: Paro and Thimphu", ne: "भुटान: पारो र थिम्फु" },
    summary: {
      en: "Fortress monasteries, quiet valleys and the climb to Tiger's Nest.",
      ne: "किल्लाजस्ता गुम्बा, शान्त उपत्यका र टाइगर्स नेस्टसम्मको उकालो।",
    },
    description: {
      en: "A short flight from Kathmandu brings you to one of the least crowded countries in Asia. The hike to Tiger's Nest takes most of a day and is kept for the end, once you are used to the height.",
      ne: "काठमाडौंबाट छोटो उडानमै एसियाको सबैभन्दा कम भीड हुने देशमध्ये एक पुगिन्छ। टाइगर्स नेस्टको उकालो झन्डै पूरा दिन लाग्छ, त्यसैले उचाइमा बानी परेपछि अन्त्यतिर राखिन्छ।",
    },
    days: 5,
    priceNpr: 210000,
    season: season.trek,
    highlights: {
      en: ["Tiger's Nest Monastery", "Punakha Dzong", "Thimphu weekend market"],
      ne: ["टाइगर्स नेस्ट गुम्बा", "पुनाखा जोङ", "थिम्फुको साप्ताहिक बजार"],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Fly to Paro, drive to Thimphu",
          ne: "पारो उडान, थिम्फु प्रस्थान",
        },
      },
      { day: "2", title: { en: "Thimphu", ne: "थिम्फु" } },
      {
        day: "3",
        title: { en: "Dochula Pass and Punakha", ne: "दोचुला पास र पुनाखा" },
      },
      {
        day: "4",
        title: { en: "Hike to Tiger's Nest", ne: "टाइगर्स नेस्ट पदयात्रा" },
      },
      { day: "5", title: { en: "Fly to Kathmandu", ne: "काठमाडौं फिर्ती" } },
    ],
    accommodation: stay.hotel,
    transport: travel.flight,
    photo: photos.bhutan,
    gallery: [photos.bhutan],
  },
  {
    ...sampleDefaults,
    slug: "lhasa-tibet",
    category: "international",
    destinations: [],
    place: { en: "Tibet", ne: "तिब्बत" },
    title: { en: "Lhasa Short Break", ne: "ल्हासा छोटो यात्रा" },
    summary: {
      en: "The Potala Palace, the Jokhang and the pilgrim circuit around them.",
      ne: "पोटाला दरबार, जोखाङ मन्दिर र वरिपरिको परिक्रमा पथ।",
    },
    description: {
      en: "Fly over the Himalaya to Lhasa at 3,650 m. The first day stays light so you can adjust. Tibet needs a group visa and permit, so ask at least four weeks ahead.",
      ne: "हिमालमाथिको उडानबाट ३,६५० मिटरको ल्हासा पुगिन्छ। उचाइमा बानी पर्न पहिलो दिन हल्का राखिन्छ। तिब्बतका लागि समूह भिसा र अनुमतिपत्र चाहिने भएकाले कम्तीमा चार साताअघि सम्पर्क गर्नुहोस्।",
    },
    days: 4,
    priceNpr: 145000,
    season: { en: "April to October", ne: "वैशाख–कात्तिक" },
    highlights: {
      en: [
        "Potala Palace",
        "Jokhang Temple and Barkhor Street",
        "Sera Monastery debates",
      ],
      ne: [
        "पोटाला दरबार",
        "जोखाङ मन्दिर र बारखोर सडक",
        "सेरा गुम्बाको शास्त्रार्थ",
      ],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: { en: "Fly to Lhasa and rest", ne: "ल्हासा उडान र विश्राम" },
      },
      {
        day: "2",
        title: { en: "Potala Palace and Jokhang", ne: "पोटाला दरबार र जोखाङ" },
      },
      {
        day: "3",
        title: {
          en: "Drepung and Sera monasteries",
          ne: "ड्रेपुङ र सेरा गुम्बा",
        },
      },
      { day: "4", title: { en: "Fly to Kathmandu", ne: "काठमाडौं फिर्ती" } },
    ],
    accommodation: stay.hotel,
    transport: travel.flight,
    photo: photos.lhasa,
    gallery: [photos.lhasa],
  },
  {
    ...sampleDefaults,
    slug: "bangkok-pattaya",
    category: "international",
    destinations: [],
    place: { en: "Thailand", ne: "थाइल्याण्ड" },
    title: { en: "Bangkok and Pattaya", ne: "बैंकक र पटाया" },
    summary: {
      en: "River temples, night markets and two easy days by the sea.",
      ne: "नदीकिनारका मन्दिर, रात्रि बजार र समुद्रकिनारमा दुई फुर्सदिला दिन।",
    },
    description: {
      en: "A popular first trip abroad from Nepal, and simple to shape around shopping, beaches or family time.",
      ne: "नेपालबाट पहिलो विदेश यात्राका लागि लोकप्रिय गन्तव्य। किनमेल, समुद्रकिनार वा पारिवारिक समयअनुसार सजिलै मिलाउन सकिन्छ।",
    },
    days: 5,
    priceNpr: 72000,
    season: { en: "November to April", ne: "कात्तिक–वैशाख" },
    highlights: {
      en: [
        "Wat Arun and the Grand Palace",
        "Coral Island boat trip",
        "Bangkok street food",
      ],
      ne: [
        "वाट अरुण र ग्रान्ड प्यालेस",
        "कोरल आइल्याण्ड डुङ्गा यात्रा",
        "बैंककका सडक खाना",
      ],
    },
    included: included.tour,
    itinerary: [
      {
        day: "1",
        title: {
          en: "Fly to Bangkok, drive to Pattaya",
          ne: "बैंकक उडान, पटाया प्रस्थान",
        },
      },
      { day: "2", title: { en: "Coral Island", ne: "कोरल आइल्याण्ड" } },
      {
        day: "3",
        title: {
          en: "Return to Bangkok, river evening",
          ne: "बैंकक फिर्ती, नदीकिनारको साँझ",
        },
      },
      { day: "4", title: { en: "Temples and markets", ne: "मन्दिर र बजार" } },
      { day: "5", title: { en: "Fly to Kathmandu", ne: "काठमाडौं फिर्ती" } },
    ],
    accommodation: stay.hotel,
    transport: travel.flight,
    photo: photos.thailand,
    gallery: [photos.thailand],
  },
  {
    ...sampleDefaults,
    slug: "india-golden-triangle",
    category: "international",
    destinations: [],
    place: { en: "India", ne: "भारत" },
    title: { en: "India's Golden Triangle", ne: "भारतको गोल्डेन ट्रायङ्गल" },
    summary: {
      en: "Delhi, Agra and Jaipur in six days, with the Taj Mahal at first light.",
      ne: "छ दिनमा दिल्ली, आगरा र जयपुर, बिहानको पहिलो किरणमा ताजमहल।",
    },
    description: {
      en: "Three cities, three eras of Indian history, linked by drives of four to five hours. Works well as an add-on before or after Nepal.",
      ne: "तीन सहर, भारतीय इतिहासका तीन युग, चारदेखि पाँच घण्टाको सडक यात्राले जोडिएका। नेपाल भ्रमणअघि वा पछि थप्न उपयुक्त।",
    },
    days: 6,
    priceNpr: 85000,
    season: { en: "October to March", ne: "असोज–चैत" },
    highlights: {
      en: [
        "Sunrise at the Taj Mahal",
        "Amber Fort, Jaipur",
        "Old Delhi by rickshaw",
      ],
      ne: [
        "ताजमहलमा सूर्योदय",
        "जयपुरको आमेर किल्ला",
        "रिक्सामा पुरानो दिल्ली",
      ],
    },
    included: included.tour,
    itinerary: [
      { day: "1", title: { en: "Fly to Delhi", ne: "दिल्ली उडान" } },
      {
        day: "2",
        title: { en: "Old and New Delhi", ne: "पुरानो र नयाँ दिल्ली" },
      },
      { day: "3", title: { en: "Drive to Agra", ne: "आगरा प्रस्थान" } },
      {
        day: "4",
        title: { en: "Taj Mahal, then Jaipur", ne: "ताजमहल, त्यसपछि जयपुर" },
      },
      {
        day: "5",
        title: { en: "Amber Fort and Jaipur", ne: "आमेर किल्ला र जयपुर" },
      },
      {
        day: "6",
        title: {
          en: "Delhi, fly to Kathmandu",
          ne: "दिल्ली हुँदै काठमाडौं फिर्ती",
        },
      },
    ],
    accommodation: stay.hotel,
    transport: travel.private,
    photo: photos.india,
    gallery: [photos.india],
  },
];
