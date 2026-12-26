import type { PhotoRecord } from "@/types/content";
import indraJatra from "@/assets/photos/indraJatra.jpg";
import bhaktapur from "@/assets/photos/bhaktapur.jpg";
import festival from "@/assets/photos/festival.jpg";
import window from "@/assets/photos/window.jpg";
import kathmanduDurbar from "@/assets/photos/kathmanduDurbar.jpg";
import patan from "@/assets/photos/patan.jpg";
import swayambhu from "@/assets/photos/swayambhu.jpg";
import boudhanath from "@/assets/photos/boudhanath.jpg";
import phewa from "@/assets/photos/phewa.jpg";
import machapuchare from "@/assets/photos/machapuchare.jpg";
import paragliding from "@/assets/photos/paragliding.jpg";
import rafting from "@/assets/photos/rafting.jpg";
import rhino from "@/assets/photos/rhino.jpg";
import chitwanRiver from "@/assets/photos/chitwanRiver.jpg";
import mustang from "@/assets/photos/mustang.jpg";
import kagbeni from "@/assets/photos/kagbeni.jpg";
import annapurna from "@/assets/photos/annapurna.jpg";
import poonHill from "@/assets/photos/poonHill.jpg";
import amaDablam from "@/assets/photos/amaDablam.jpg";
import everestTrail from "@/assets/photos/everestTrail.jpg";
import namche from "@/assets/photos/namche.jpg";
import bridge from "@/assets/photos/bridge.jpg";
import hiking from "@/assets/photos/hiking.jpg";
import langtang from "@/assets/photos/langtang.jpg";
import lumbini from "@/assets/photos/lumbini.jpg";
import lumbiniMonastery from "@/assets/photos/lumbiniMonastery.jpg";
import bhutan from "@/assets/photos/bhutan.jpg";
import lhasa from "@/assets/photos/lhasa.jpg";
import thailand from "@/assets/photos/thailand.jpg";
import india from "@/assets/photos/india.jpg";
import airport from "@/assets/photos/airport.jpg";
import road from "@/assets/photos/road.jpg";
import car from "@/assets/photos/car.jpg";
import suv from "@/assets/photos/suv.jpg";
import jeep from "@/assets/photos/jeep.jpg";
import hiace from "@/assets/photos/hiace.jpg";
import minibus from "@/assets/photos/minibus.jpg";
import bus from "@/assets/photos/bus.jpg";
import stayHeritage from "@/assets/photos/stayHeritage.jpg";
import stayLakeside from "@/assets/photos/stayLakeside.jpg";
import stayLodge from "@/assets/photos/stayLodge.jpg";
import stayTeaHouse from "@/assets/photos/stayTeaHouse.jpg";
import jomsom from "@/assets/photos/jomsom.jpg";
import prayerWheel from "@/assets/photos/prayerWheel.jpg";
import pottery from "@/assets/photos/pottery.jpg";
import redPanda from "@/assets/photos/redPanda.jpg";
import gokyo from "@/assets/photos/gokyo.jpg";
import dhaulagiri from "@/assets/photos/dhaulagiri.jpg";
import maskedDancer from "@/assets/photos/maskedDancer.jpg";
import everest from "@/assets/photos/everest.jpg";

/**
 * Stand-in photos from Wikimedia Commons. Their licences require the credit, so
 * replace `credit` together with the picture when the company's own photos are
 * ready. Everything listed here appears on the Photo credits page.
 */
export const photos = {
  indraJatra: {
    src: indraJatra,
    alt: {
      en: "Crowd filling the steps of a red temple in Kathmandu Durbar Square during Indra Jatra",
      ne: "इन्द्रजात्राका बेला काठमाडौं दरबार क्षेत्रको मन्दिरका खुड्किलाभरि मानिस",
    },
    credit: {
      author: "Saroj Pandey",
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Indra_Jatra.jpg",
    },
  },
  bhaktapur: {
    src: bhaktapur,
    alt: {
      en: "Festival crowd around the five-storey Nyatapola temple in Bhaktapur",
      ne: "भक्तपुरको पाँचतले न्यातपोल मन्दिर वरिपरि जात्राको भीड",
    },
    credit: {
      author: "Nrik kiran",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Bisket_Jatra_festival_2018_at_the_Nyatapola_temple,_Bhaktapur.jpg",
    },
  },
  festival: {
    src: festival,
    alt: {
      en: "Palanquins and umbrellas carried through a crowd during Bisket Jatra",
      ne: "बिस्केट जात्रामा भीडबीच बोकिएका खट र छाता",
    },
    credit: {
      author: "NareshKTha",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Bisket-Jatra.jpg",
    },
  },
  window: {
    src: window,
    alt: {
      en: "Carved wooden windows on the old royal palace at Hanuman Dhoka",
      ne: "हनुमान ढोका दरबारका कलात्मक काठे झ्याल",
    },
    credit: {
      author: "Chainwit.",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Beautiful_panels_of_Hanuman_Dhoka_2023_January_(im_01.jpg",
    },
  },
  kathmanduDurbar: {
    src: kathmanduDurbar,
    alt: {
      en: "Wooden chariot in front of the white palace at Kathmandu Durbar Square",
      ne: "काठमाडौं दरबार क्षेत्रको सेतो दरबारअगाडि काठको रथ",
    },
    credit: {
      author: "Ganesh Paudel",
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Indra_jatra_chariot_GP_(1).JPG",
    },
  },
  patan: {
    src: patan,
    alt: {
      en: "Temples lining Patan Durbar Square",
      ne: "पाटन दरबार क्षेत्रका मन्दिरहरू",
    },
    credit: {
      author: "Goutam1962",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Durbar_Square_Patan_Kathmandu_14.jpg",
    },
  },
  swayambhu: {
    src: swayambhu,
    alt: {
      en: "Stupa of Swayambhunath above Kathmandu",
      ne: "काठमाडौंमाथि स्वयम्भूनाथ स्तूप",
    },
    credit: {
      author: "Vysakh Premkumar",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Gilded_spire_and_Buddha_eyes_of_Swayambhunath_stupa_(2026-11-23-1500).jpg",
    },
  },
  boudhanath: {
    src: boudhanath,
    alt: {
      en: "Boudhanath stupa with lines of prayer flags",
      ne: "लुङ्दर झुन्डिएको बौद्धनाथ स्तूप",
    },
    credit: {
      author: "Getlostforever",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Boudhanath_Stupa_seen_from_the_street,_Kathmandu,_Nepal_(September_2026).jpg",
    },
  },
  phewa: {
    src: phewa,
    alt: {
      en: "Phewa Lake and Pokhara with the Annapurna range behind",
      ne: "अन्नपूर्ण शृङ्खलाको पृष्ठभूमिमा फेवा ताल र पोखरा",
    },
    credit: {
      author: "Saroj Pandey",
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Annapurna_Range_and_the_Phewa_Lake.jpg",
    },
  },
  machapuchare: {
    src: machapuchare,
    alt: {
      en: "Machapuchare, the fishtail peak, above Pokhara",
      ne: "पोखरामाथि माछापुच्छ्रे हिमाल",
    },
    credit: {
      author: "Amogh Risal",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Machhapuchhre_Himal_Pokhara.jpg",
    },
  },
  paragliding: {
    src: paragliding,
    alt: {
      en: "Paraglider flying over Phewa Lake",
      ne: "फेवा तालमाथि प्याराग्लाइडिङ",
    },
    credit: {
      author: "Nirmal Dulal",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Arial_view_of_Pokhara_03.jpg",
    },
  },
  rafting: {
    src: rafting,
    alt: {
      en: "Rafters in red life jackets listening to a guide beside the Trishuli River",
      ne: "त्रिशूली नदी किनारमा गाइडका कुरा सुन्दै राफ्टिङ टोली",
    },
    credit: {
      author: "Bijay Chaurasia",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Demonstration_Before_Raft-Rafting_in_Trishuli_River,_Nepal-3060.jpg",
    },
  },
  rhino: {
    src: rhino,
    alt: {
      en: "One-horned rhinoceros in Chitwan National Park",
      ne: "चितवन राष्ट्रिय निकुञ्जमा एकसिङ्गे गैँडा",
    },
    credit: {
      author: "Charles J. Sharp",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Indian_rhinoceros_(Rhinoceros_unicornis)_3.jpg",
    },
  },
  chitwanRiver: {
    src: chitwanRiver,
    alt: {
      en: "Rhinoceroses at the edge of a forest river in Chitwan",
      ne: "चितवनको जङ्गलमा खोला किनारका गैँडाहरू",
    },
    credit: {
      author: "Suyesha-Pooja",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:4x_Rhinos.jpg",
    },
  },
  mustang: {
    src: mustang,
    alt: {
      en: "Fields and dry hills around Lo Manthang in Upper Mustang",
      ne: "माथिल्लो मुस्ताङको लोमान्थाङ वरपरका खेत र सुक्खा पहाड",
    },
    credit: {
      author: "Nirojsedhai",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Lomangthang.jpg",
    },
  },
  kagbeni: {
    src: kagbeni,
    alt: {
      en: "Village of Kagbeni behind green barley fields in Mustang",
      ne: "मुस्ताङमा हरिया जौबारीपछाडि कागबेनी गाउँ",
    },
    credit: {
      author: "Mohan K. Duwal",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Farming_in_Kagbeni,_Nepal.jpg",
    },
  },
  annapurna: {
    src: annapurna,
    alt: {
      en: "Lodges at Annapurna Base Camp lit up at night under snow peaks",
      ne: "हिमालमुनि राति उज्यालो बलेका अन्नपूर्ण आधार शिविरका लज",
    },
    credit: {
      author: "Mithunkunwar9",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:ABC_night.jpg",
    },
  },
  poonHill: {
    src: poonHill,
    alt: {
      en: "Mountains behind a line of pines at sunrise, seen from Poon Hill",
      ne: "पुनहिलबाट सूर्योदयमा देखिएका सल्लाघारीपछाडिका हिमाल",
    },
    credit: {
      author: "Bijay Chaurasia",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Annapurna_South,_Himchuli,_Machapuchare_Himal-3794.jpg",
    },
  },
  amaDablam: {
    src: amaDablam,
    alt: {
      en: "Ama Dablam in the Everest region",
      ne: "सगरमाथा क्षेत्रको आमा दब्लम हिमाल",
    },
    credit: {
      author: "Vyacheslav Argenberg",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Ama_Dablam,_Nepal.jpg",
    },
  },
  everestTrail: {
    src: everestTrail,
    alt: {
      en: "Steep peaks above a turquoise lake in the Everest region",
      ne: "सगरमाथा क्षेत्रमा नीलो तालमाथि ठाडा हिमाल",
    },
    credit: {
      author: "Photo Saurav",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Amazing_Nepal.jpg",
    },
  },
  namche: {
    src: namche,
    alt: {
      en: "Namche Bazaar on its hillside below snow peaks",
      ne: "हिमालमुनि पाखामा बसेको नाम्चे बजार",
    },
    credit: {
      author: "Nirojsedhai",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Namche_Bazaar_facing_Kongde_Ri_towards_west.jpg",
    },
  },
  bridge: {
    src: bridge,
    alt: {
      en: "Trekker waiting while a yak crosses a suspension bridge",
      ne: "झोलुङ्गे पुलमा चौँरी तर्दै गर्दा पर्खिरहेको पदयात्री",
    },
    credit: {
      author: "John Pavelka from Austin, TX, USA",
      license: "CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Bridge_Traffic_(7476663788).jpg",
    },
  },
  hiking: {
    src: hiking,
    alt: {
      en: "Stone chorten in the middle of a paved hill trail near Chomrong",
      ne: "छोम्रोङ नजिक ढुङ्गा छापिएको गोरेटोको बीचमा चोर्तेन",
    },
    credit: {
      author: "Bijay Chaurasia",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Chorten_in_middle_of_trekking_trial,_Chomrong-Kaski_District-2987.jpg",
    },
  },
  langtang: {
    src: langtang,
    alt: {
      en: "Kyanjin Gompa village in the Langtang valley",
      ne: "लाङटाङ उपत्यकाको क्यान्जिन गुम्बा गाउँ",
    },
    credit: {
      author: "Santosh Yonjan",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Kenzin_valley_Rasuwa.jpg",
    },
  },
  lumbini: {
    src: lumbini,
    alt: {
      en: "Maya Devi Temple in Lumbini",
      ne: "लुम्बिनीको मायादेवी मन्दिर",
    },
    credit: {
      author: "Anjan Sharma",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Birthplace_of_Lord_Buddha.jpg",
    },
  },
  lumbiniMonastery: {
    src: lumbiniMonastery,
    alt: {
      en: "Sacred garden beside the Maya Devi Temple in Lumbini",
      ne: "लुम्बिनीमा मायादेवी मन्दिर छेउको पवित्र उद्यान",
    },
    credit: {
      author: "Bibek Raj Pandeya",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:BRP_Lumbini_Mayadevi_temple.jpg",
    },
  },
  bhutan: {
    src: bhutan,
    alt: {
      en: "Paro Taktsang monastery on a cliff in Bhutan",
      ne: "भुटानको भीरमा रहेको पारो ताक्छाङ गुम्बा",
    },
    credit: {
      author: "Han Minh Chu",
      license: "CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Bhutan_mountains.jpg",
    },
  },
  lhasa: {
    src: lhasa,
    alt: { en: "Potala Palace in Lhasa", ne: "ल्हासाको पोताला दरबार" },
    credit: {
      author: "Chen Zhi",
      license: "CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Chengguan,_Lhasa,_Tibet,_China_-_panoramio_(49).jpg",
    },
  },
  thailand: {
    src: thailand,
    alt: { en: "Wat Arun temple in Bangkok", ne: "बैंककको वात अरुण मन्दिर" },
    credit: {
      author: "กสิณธร ราชโอรส",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:(2020)_%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B8%B8%E0%B8%93%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%A1%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A7%E0%B8%A3%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3_%E0%B9%80%E0%B8%82%E0%B8%95%E0%B8%9A%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%AD%E0%B8%81%E0%B9%83%E0%B8%AB%E0%B8%8D%E0%B9%88_%E0%B8%81%E0%B8%A3%E0%B8%B8%E0%B8%87%E0%B9%80%E0%B8%97%E0%B8%9E%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%99%E0%B8%84%E0%B8%A3_(5).jpg",
    },
  },
  india: {
    src: india,
    alt: {
      en: "Taj Mahal reflected in the Yamuna River",
      ne: "यमुना नदीमा प्रतिबिम्बित ताजमहल",
    },
    credit: {
      author: "Antrix3",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Aks_The_Reflection_Taj_Mahal.jpg",
    },
  },
  airport: {
    src: airport,
    alt: {
      en: "Aircraft on the apron at Tribhuvan International Airport, Kathmandu",
      ne: "काठमाडौंको त्रिभुवन अन्तर्राष्ट्रिय विमानस्थलमा जहाज",
    },
    credit: {
      author: "Bijay Chaurasia",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Buddha_Air,_ATR_72-500_(9N-ANP)_at_Tribhuvan_International_Airport_(TIA)-070A2327.jpg",
    },
  },
  road: {
    src: road,
    alt: {
      en: "Track climbing across a mountain pass in Nepal",
      ne: "नेपालको हिमाली भञ्ज्याङ हुँदै उकालो लागेको बाटो",
    },
    credit: {
      author: "Sergey Pashko",
      license: "CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Go_up_to_the_pass_Jungben_La_(5557)_in_August_-_panoramio.jpg",
    },
  },
  car: {
    src: car,
    alt: {
      en: "White sedan parked at the roadside",
      ne: "सडक छेउमा रोकिएको सेतो कार",
    },
    credit: {
      author: "© M 93",
      license: "CC BY-SA 3.0 de",
      url: "https://commons.wikimedia.org/wiki/File:Suzuki_Dzire_(III,_Facelift)_%E2%80%93_f_29112026.jpg",
    },
  },
  suv: {
    src: suv,
    alt: {
      en: "Grey five-seat SUV in a car park",
      ne: "पार्किङमा रोकिएको खैरो एसयूभी",
    },
    credit: {
      author: "Dairokkan9",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:2021_Hyundai_Creta_SX(O)_CRDi_(India)_front_view.jpg",
    },
  },
  jeep: {
    src: jeep,
    alt: {
      en: "White four-wheel-drive jeep on a city street",
      ne: "सहरको सडकमा सेतो फोरह्विल जिप",
    },
    credit: {
      author: "EurovisionNim",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:2018_Toyota_Land_Cruiser_Prado_(GDJ150R)_VX_4WD_wagon_(2018-06-05)_01.jpg",
    },
  },
  hiace: {
    src: hiace,
    alt: { en: "Silver Toyota Hiace van", ne: "चाँदी रङको टोयोटा हायस भ्यान" },
    credit: {
      author: "User3204",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:2020_Toyota_HiAce_(front).jpg",
    },
  },
  minibus: {
    src: minibus,
    alt: {
      en: "White tourist minibus with its door open",
      ne: "ढोका खुला रहेको सेतो पर्यटक मिनिबस",
    },
    credit: {
      author: "Jean Housen",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:20230606_Tashkent153.jpg",
    },
  },
  bus: {
    src: bus,
    alt: {
      en: "Large tourist coach on a tree-lined street",
      ne: "रूखले घेरिएको सडकमा ठूलो पर्यटक बस",
    },
    credit: {
      author: "Antonio Vera",
      license: "CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:268_THP_-_Flickr_-_antoniovera1.jpg",
    },
  },
  stayHeritage: {
    src: stayHeritage,
    alt: {
      en: "Hotel lobby in Kathmandu with carved wooden panels",
      ne: "काठका बुट्टेदार भित्ता भएको काठमाडौंको होटल लबी",
    },
    credit: {
      author: "Allie_Caulfield from Germany",
      license: "CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:2015-03-30_04-15_Nepal_051_Kathmandu,_Thamel,_International_Guesthouse_(17151715087).jpg",
    },
  },
  stayLakeside: {
    src: stayLakeside,
    alt: {
      en: "Rooftops in Pokhara with snow mountains behind",
      ne: "हिमालको पृष्ठभूमिमा पोखराका घरका छाना",
    },
    credit: {
      author: "Mahendra Raj Adhikari",
      license: "CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Hotel_and_Mountain_View.JPG",
    },
  },
  stayLodge: {
    src: stayLodge,
    alt: {
      en: "Thatched clay houses in Sauraha, Chitwan",
      ne: "चितवन, सौराहाका खरले छाएका माटाका घर",
    },
    credit: {
      author: "Ralf Lotys (Sicherlich)",
      license: "CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:2009-03_Sauraha_06.jpg",
    },
  },
  stayTeaHouse: {
    src: stayTeaHouse,
    alt: {
      en: "Terrace of a trekking lodge in Ghorepani",
      ne: "घोरेपानीको ट्रेकिङ लजको आँगन",
    },
    credit: {
      author: "Pratap Baniya",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Banthanti_Tadapani_Ghorepaani_2.jpg",
    },
  },
  jomsom: {
    src: jomsom,
    alt: {
      en: "Striped monastery near Jomsom below snow mountains",
      ne: "जोमसोम नजिक हिमालमुनिको रङ्गीन गुम्बा",
    },
    credit: {
      author: "Faj2323",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:160322-011_Gompa,_Jomsom.jpg",
    },
  },
  prayerWheel: {
    src: prayerWheel,
    alt: {
      en: "Two women sitting by a wooden door, one turning a prayer wheel",
      ne: "काठको ढोका छेउमा बसेका दुई महिला, एक जना माने घुमाउँदै",
    },
    credit: {
      author: "Original: Anton Gutmann Derivative work: Radomianin",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Evening_pray_(edited).jpg",
    },
  },
  pottery: {
    src: pottery,
    alt: { en: "Clay pots piled up to dry", ne: "सुकाउन राखिएका माटाका भाँडा" },
    credit: {
      author: "Bijay chaurasia",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Clay_Pots-BW-IMG_7303.jpg",
    },
  },
  redPanda: {
    src: redPanda,
    alt: {
      en: "Red panda, a native of the Langtang forests",
      ne: "लाङटाङका जङ्गलमा पाइने हाब्रे",
    },
    credit: {
      author: "Sunuwargr",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Curious_Red_Panda_Cub_in_Langtang_National_Park.jpg",
    },
  },
  gokyo: {
    src: gokyo,
    alt: {
      en: "Turquoise Gokyo Lake beside a glacier, seen from Gokyo Ri",
      ne: "गोक्यो रीबाट देखिएको हिमनदी छेउको गोक्यो ताल",
    },
    credit: {
      author: "Vyacheslav Argenberg",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Gokyo_Ri_summit,_Gokyo_Lake,_Nepal,_Himalayas.jpg",
    },
  },
  dhaulagiri: {
    src: dhaulagiri,
    alt: {
      en: "First sunlight on Dhaulagiri above a sea of cloud",
      ne: "बादलमाथि धौलागिरिमा पहिलो घाम",
    },
    credit: {
      author: "Madhabdhk",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Dhaulagiri_from_Ghorepani.jpg",
    },
  },
  maskedDancer: {
    src: maskedDancer,
    alt: {
      en: "Masked dancer with a garland during Indra Jatra",
      ne: "इन्द्रजात्रामा माला लगाएको मुकुण्डोधारी नर्तक",
    },
    credit: {
      author: "SuyogyaRT",
      license: "CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Devi_Nach_(Di_Pyakhan).jpg",
    },
  },
  everest: {
    src: everest,
    alt: {
      en: "Mount Everest seen from the west",
      ne: "पश्चिमबाट देखिएको सगरमाथा",
    },
    credit: {
      author: "Vyacheslav Argenberg",
      license: "CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Everest,_Nuptse,_Khumbu_Glacier,_Nepal,_Himalayas.jpg",
    },
  },
} satisfies Record<string, PhotoRecord>;

export type PhotoKey = keyof typeof photos;
