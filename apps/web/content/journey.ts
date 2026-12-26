import type { DestinationSlug, Localized, PhotoRecord } from "@/types/content";
import { photos } from "./photos";

type JourneyStop = {
  destination: DestinationSlug;
  photo: PhotoRecord;
  note: Localized;
};

/** The road trip on the homepage. Names and altitudes come from destinations. */
export const journeyStops: JourneyStop[] = [
  {
    destination: "kathmandu",
    photo: photos.swayambhu,
    note: {
      en: "We pick you up at your hotel or the airport. Bags go in the hold.",
      ne: "होटल वा विमानस्थलबाटै लिन आउँछौं। झोला बसको डिकीमा राखिन्छ।",
    },
  },
  {
    destination: "chitwan",
    photo: photos.chitwanRiver,
    note: {
      en: "Five to six hours down to the plains, with stops for tea and photos.",
      ne: "चिया र फोटोका लागि रोकिँदै पाँच–छ घण्टामा तराई झरिन्छ।",
    },
  },
  {
    destination: "pokhara",
    photo: photos.phewa,
    note: {
      en: "Change here. The road ahead is narrow and rough, so a 4WD takes over.",
      ne: "यहाँ गाडी फेरिन्छ। अगाडिको बाटो साँघुरो र कठिन भएकाले फोरह्विल चढिन्छ।",
    },
  },
  {
    destination: "mustang",
    photo: photos.mustang,
    note: {
      en: "Up the Kali Gandaki valley to Lo Manthang, at mountain pace.",
      ne: "कालीगण्डकी उपत्यका हुँदै लोमान्थाङसम्म, पहाडी गतिमा।",
    },
  },
];

/** The stop where the coach hands over to the 4WD. */
export const journeyChangeAt: DestinationSlug = "pokhara";
