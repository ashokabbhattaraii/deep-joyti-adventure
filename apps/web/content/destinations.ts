import type { DestinationRecord } from "@/types/content";
import { photos } from "./photos";

/** Ordered from the plains to the high Himalaya. */
export const destinations: DestinationRecord[] = [
  {
    slug: "lumbini",
    name: { en: "Lumbini", ne: "लुम्बिनी" },
    region: { en: "Terai plains", ne: "तराई" },
    altitude: 150,
    altitudePoint: { en: "Sacred Garden", ne: "पवित्र उद्यान" },
    bestSeason: { en: "October to March", ne: "असोज–चैत" },
    gettingThere: {
      en: "Fly to Bhairahawa, or drive 8 to 10 hours from Kathmandu.",
      ne: "भैरहवासम्म उडान, वा काठमाडौंबाट ८ देखि १० घण्टाको सडक यात्रा।",
    },
    summary: {
      en: "The birthplace of the Buddha, set among quiet gardens and monasteries built by many nations.",
      ne: "बुद्धको जन्मस्थल, शान्त उद्यान र विभिन्न देशले बनाएका विहारहरूको बीचमा।",
    },
    description: {
      en: "Pilgrims come to the Maya Devi Temple, the Ashoka Pillar and the pond beside them. North of the garden, a long canal leads past monasteries from across the Buddhist world. Early morning is the calmest time to walk or cycle here.",
      ne: "तीर्थयात्रीहरू मायादेवी मन्दिर, अशोक स्तम्भ र नजिकैको पोखरी दर्शन गर्न आउँछन्। उद्यानको उत्तरतर्फ लामो नहरको दुवै किनारमा संसारभरिका बौद्ध विहार छन्। हिँड्न वा साइकल चलाउन बिहानको समय सबैभन्दा शान्त हुन्छ।",
    },
    highlights: {
      en: [
        "Maya Devi Temple and Ashoka Pillar",
        "Monastic zone by bicycle",
        "World Peace Pagoda",
      ],
      ne: [
        "मायादेवी मन्दिर र अशोक स्तम्भ",
        "साइकलमा विहार क्षेत्र भ्रमण",
        "विश्व शान्ति स्तूप",
      ],
    },
    photo: photos.lumbini,
    gallery: [photos.lumbini, photos.lumbiniMonastery],
  },
  {
    slug: "chitwan",
    name: { en: "Chitwan", ne: "चितवन" },
    region: { en: "Inner Terai", ne: "भित्री तराई" },
    altitude: 180,
    altitudePoint: { en: "Sauraha", ne: "सौराहा" },
    bestSeason: { en: "October to March", ne: "असोज–चैत" },
    gettingThere: {
      en: "Fly to Bharatpur, or drive 5 to 6 hours from Kathmandu or Pokhara.",
      ne: "भरतपुरसम्म उडान, वा काठमाडौं र पोखराबाट ५ देखि ६ घण्टाको सडक यात्रा।",
    },
    summary: {
      en: "Grassland and sal forest where one-horned rhinos graze and Tharu villages keep their own traditions.",
      ne: "एकसिङ्गे गैंडा चर्ने घाँसे मैदान र सालको जङ्गल, अनि आफ्नै परम्परा जोगाएका थारू गाउँहरू।",
    },
    description: {
      en: "Chitwan National Park is a UNESCO World Heritage Site. Go in by jeep, on foot with a licensed guide, or by dugout canoe on the Rapti River. Rhinos are often seen, while tigers are rare and never promised.",
      ne: "चितवन राष्ट्रिय निकुञ्ज युनेस्को विश्व सम्पदामा सूचीकृत छ। जिप, अनुमतिप्राप्त गाइडसँग पैदल, वा राप्ती नदीमा डुङ्गाबाट निकुञ्ज घुम्न सकिन्छ। गैंडा प्रायः देखिन्छ, तर बाघ विरलै भेटिन्छ।",
    },
    highlights: {
      en: [
        "Jeep safari in the national park",
        "Canoe ride on the Rapti River",
        "Tharu village walk and stick dance",
      ],
      ne: [
        "राष्ट्रिय निकुञ्जमा जिप सफारी",
        "राप्ती नदीमा डुङ्गा सयर",
        "थारू गाउँ भ्रमण र लाठी नाच",
      ],
    },
    photo: photos.rhino,
    gallery: [photos.rhino, photos.chitwanRiver],
  },
  {
    slug: "pokhara",
    name: { en: "Pokhara", ne: "पोखरा" },
    region: { en: "Middle hills", ne: "मध्य पहाड" },
    altitude: 822,
    altitudePoint: { en: "Lakeside", ne: "लेकसाइड" },
    bestSeason: { en: "October to April", ne: "असोज–वैशाख" },
    gettingThere: {
      en: "A 25-minute flight, or 7 to 9 hours by road from Kathmandu.",
      ne: "काठमाडौंबाट २५ मिनेटको उडान, वा ७ देखि ९ घण्टाको सडक यात्रा।",
    },
    summary: {
      en: "A lakeside city with the Annapurna range standing directly behind it.",
      ne: "अन्नपूर्ण हिमशृङ्खला ठीक पछाडि उभिएको तालको सहर।",
    },
    description: {
      en: "Row across Phewa Lake to the island temple of Tal Barahi, watch sunrise from Sarangkot, or launch a paraglider from the same ridge. Pokhara is also the starting point for treks in the Annapurna region.",
      ne: "फेवातालमा डुङ्गा चढेर तालबाराही मन्दिर पुग्नुहोस्, सराङकोटबाट सूर्योदय हेर्नुहोस्, वा त्यही डाँडाबाट प्याराग्लाइडिङ गर्नुहोस्। अन्नपूर्ण क्षेत्रका पदयात्रा पनि यहीँबाट सुरु हुन्छन्।",
    },
    highlights: {
      en: [
        "Boat to Tal Barahi temple",
        "Sunrise from Sarangkot",
        "Paragliding above the lake",
      ],
      ne: [
        "डुङ्गामा तालबाराही मन्दिर",
        "सराङकोटबाट सूर्योदय",
        "तालमाथि प्याराग्लाइडिङ",
      ],
    },
    photo: photos.phewa,
    gallery: [photos.phewa, photos.machapuchare, photos.paragliding],
  },
  {
    slug: "kathmandu",
    name: { en: "Kathmandu", ne: "काठमाडौं" },
    region: { en: "Kathmandu Valley", ne: "काठमाडौं उपत्यका" },
    altitude: 1400,
    altitudePoint: { en: "City centre", ne: "सहरको केन्द्र" },
    bestSeason: { en: "September to May", ne: "भदौ–जेठ" },
    gettingThere: {
      en: "International flights land at Tribhuvan International Airport.",
      ne: "अन्तर्राष्ट्रिय उडान त्रिभुवन अन्तर्राष्ट्रिय विमानस्थलमा अवतरण गर्छन्।",
    },
    summary: {
      en: "Three old royal cities, two great stupas and a festival calendar that rarely pauses.",
      ne: "तीन पुराना राजसी सहर, दुई ठूला स्तूप र प्रायः कहिल्यै नरोकिने जात्राहरू।",
    },
    description: {
      en: "Kathmandu, Patan and Bhaktapur each grew around a palace square of brick and carved timber. Boudhanath and Swayambhunath draw pilgrims every morning. Come in early autumn and you may meet the chariots of Indra Jatra in the street.",
      ne: "काठमाडौं, पाटन र भक्तपुर इँटा र कुँदिएको काठका दरबार क्षेत्रवरिपरि विकसित भए। बौद्धनाथ र स्वयम्भूनाथमा हरेक बिहान श्रद्धालुको घुइँचो लाग्छ। शरद ऋतुको सुरुमा आउनुभयो भने इन्द्रजात्राका रथ सडकमै भेटिन सक्छन्।",
    },
    highlights: {
      en: [
        "Kathmandu, Patan and Bhaktapur Durbar Squares",
        "Boudhanath and Swayambhunath stupas",
        "Pashupatinath and the Bagmati ghats",
      ],
      ne: [
        "काठमाडौं, पाटन र भक्तपुर दरबार क्षेत्र",
        "बौद्धनाथ र स्वयम्भूनाथ स्तूप",
        "पशुपतिनाथ र बागमती घाट",
      ],
    },
    photo: photos.boudhanath,
    gallery: [
      photos.boudhanath,
      photos.kathmanduDurbar,
      photos.patan,
      photos.swayambhu,
    ],
  },
  {
    slug: "mustang",
    name: { en: "Mustang", ne: "मुस्ताङ" },
    region: { en: "Trans-Himalaya", ne: "हिमालपारि" },
    altitude: 3840,
    altitudePoint: { en: "Lo Manthang", ne: "लोमान्थाङ" },
    bestSeason: { en: "March to November", ne: "चैत–मंसिर" },
    gettingThere: {
      en: "Fly from Pokhara to Jomsom, or go by 4WD along the Kali Gandaki.",
      ne: "पोखराबाट जोमसोमसम्म उडान, वा कालीगण्डकीको बाटो हुँदै फोरह्विल गाडीमा।",
    },
    summary: {
      en: "A high desert of red cliffs, cave dwellings and walled villages north of the main Himalaya.",
      ne: "मुख्य हिमालको उत्तरमा राता भीर, गुफा बस्ती र पर्खालले घेरिएका गाउँ भएको उच्च मरुभूमि।",
    },
    description: {
      en: "The mountains hold back the monsoon, so Mustang stays dry when the rest of Nepal is wet. Muktinath is open to all visitors. Foreign travellers need a restricted-area permit for Upper Mustang beyond Kagbeni.",
      ne: "हिमालले मनसुन रोक्ने भएकाले नेपालका अन्य भाग भिजेका बेला पनि मुस्ताङ सुख्खा रहन्छ। मुक्तिनाथ सबैका लागि खुला छ। कागबेनीमाथिको उपल्लो मुस्ताङका लागि विदेशी यात्रुलाई निषेधित क्षेत्रको अनुमतिपत्र चाहिन्छ।",
    },
    highlights: {
      en: [
        "Walled town of Lo Manthang",
        "Muktinath temple",
        "Kagbeni and the Kali Gandaki valley",
      ],
      ne: [
        "पर्खालले घेरिएको लोमान्थाङ",
        "मुक्तिनाथ मन्दिर",
        "कागबेनी र कालीगण्डकी उपत्यका",
      ],
    },
    photo: photos.mustang,
    gallery: [photos.mustang, photos.kagbeni],
  },
  {
    slug: "annapurna",
    name: { en: "Annapurna region", ne: "अन्नपूर्ण क्षेत्र" },
    region: { en: "Central Himalaya", ne: "मध्य हिमाल" },
    altitude: 4130,
    altitudePoint: { en: "Annapurna Base Camp", ne: "अन्नपूर्ण आधार शिविर" },
    bestSeason: {
      en: "March to May, October to November",
      ne: "चैत–जेठ, असोज–मंसिर",
    },
    gettingThere: {
      en: "Start from Pokhara, then drive 2 to 3 hours to the trailhead.",
      ne: "पोखराबाट २ देखि ३ घण्टाको सडक यात्रापछि पदमार्ग सुरु हुन्छ।",
    },
    summary: {
      en: "Stone villages, rhododendron forest and a base camp ringed by peaks on every side.",
      ne: "ढुङ्गाका गाउँ, गुराँसको वन र चारैतिर हिमालले घेरिएको आधार शिविर।",
    },
    description: {
      en: "The trails here climb quickly from rice terraces to glacier. Short on time? Ghorepani and Poon Hill give a wide mountain view in five days. With longer, walk into the Annapurna Sanctuary itself.",
      ne: "यहाँका पदमार्ग धानका गह्राबाट छिट्टै हिमनदीसम्म उक्लिन्छन्। समय कम भए घोरेपानी र पुनहिलबाट पाँच दिनमै फराकिलो हिमाली दृश्य देखिन्छ। समय धेरै भए अन्नपूर्ण आधार शिविरसम्मै जानुहोस्।",
    },
    highlights: {
      en: [
        "Annapurna Base Camp",
        "Sunrise from Poon Hill",
        "Gurung villages of Ghandruk and Chhomrong",
      ],
      ne: [
        "अन्नपूर्ण आधार शिविर",
        "पुनहिलबाट सूर्योदय",
        "घान्द्रुक र छोम्रोङका गुरुङ गाउँ",
      ],
    },
    photo: photos.annapurna,
    gallery: [photos.annapurna, photos.poonHill],
  },
  {
    slug: "everest",
    name: { en: "Everest region", ne: "सगरमाथा क्षेत्र" },
    region: { en: "Khumbu", ne: "खुम्बु" },
    altitude: 5364,
    altitudePoint: { en: "Everest Base Camp", ne: "सगरमाथा आधार शिविर" },
    bestSeason: {
      en: "March to May, October to November",
      ne: "चैत–जेठ, असोज–मंसिर",
    },
    gettingThere: {
      en: "Fly to Lukla, then walk. There is no road to the upper Khumbu.",
      ne: "लुक्लासम्म उडान, त्यसपछि पैदल। माथिल्लो खुम्बुसम्म सडक छैन।",
    },
    summary: {
      en: "Sherpa towns, monastery courtyards and the trail to the foot of the highest mountain on Earth.",
      ne: "शेर्पा बस्ती, गुम्बाका आँगन र संसारको सर्वोच्च शिखरको फेदसम्म पुग्ने बाटो।",
    },
    description: {
      en: "The walk to base camp passes Namche Bazaar and Tengboche Monastery, with Ama Dablam in view for days. The altitude is serious, so a good plan includes rest days at Namche and Dingboche.",
      ne: "आधार शिविरको बाटो नाम्चे बजार र तेङ्बोचे गुम्बा हुँदै जान्छ, र धेरै दिनसम्म आमादब्लम देखिइरहन्छ। उचाइ गम्भीर विषय हो, त्यसैले राम्रो योजनामा नाम्चे र दिङ्बोचेमा विश्रामका दिन हुन्छन्।",
    },
    highlights: {
      en: [
        "Everest Base Camp at 5,364 m",
        "Namche Bazaar",
        "Tengboche Monastery and Ama Dablam",
      ],
      ne: [
        "५,३६४ मिटरमा सगरमाथा आधार शिविर",
        "नाम्चे बजार",
        "तेङ्बोचे गुम्बा र आमादब्लम",
      ],
    },
    photo: photos.amaDablam,
    gallery: [photos.amaDablam, photos.everestTrail, photos.namche],
  },
];
