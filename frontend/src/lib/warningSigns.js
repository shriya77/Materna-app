// The 15 urgent maternal warning signs, from the CDC's Hear Her campaign:
// https://www.cdc.gov/hearher/maternal-warning-signs/index.html
//
// This is a fixed list on purpose. Nothing here is scored, guessed or generated:
// if someone picks any sign, the answer is always "get medical care now".
//
// stage: when the sign applies ("both", "pregnant" or "after").
// say:   the plain English sentence shown to medical staff.
// The translations still need to be checked by a fluent speaker. The official
// posters linked in hearMeStrings.js are the reference.

export const WARNING_SIGNS = [
  {
    id: "breathing",
    stage: "both",
    say: "I am having trouble breathing.",
    name: {
      en: "Trouble breathing",
      es: "Dificultad para respirar",
      hi: "साँस लेने में कठिनाई",
      zh: "呼吸困难",
      ta: "மூச்சுவிடுவதில் சிரமம்",
    },
  },
  {
    id: "chest",
    stage: "both",
    say: "I have chest pain or a fast-beating heart.",
    name: {
      en: "Chest pain or fast-beating heart",
      es: "Dolor en el pecho o latidos rápidos",
      hi: "सीने में दर्द या तेज़ धड़कन",
      zh: "胸痛或心跳加快",
      ta: "நெஞ்சுவலி அல்லது வேகமான இதயத்துடிப்பு",
    },
  },
  {
    id: "bleeding-during",
    stage: "pregnant",
    say: "I have vaginal bleeding or fluid leaking.",
    name: {
      en: "Vaginal bleeding or fluid leaking",
      es: "Sangrado vaginal o pérdida de líquido",
      hi: "योनि से खून या तरल का रिसाव",
      zh: "阴道出血或漏液",
      ta: "பிறப்புறுப்பில் இரத்தப்போக்கு அல்லது திரவக் கசிவு",
    },
  },
  {
    id: "bleeding-after",
    stage: "after",
    say: "I have heavy vaginal bleeding or bad-smelling discharge.",
    name: {
      en: "Heavy vaginal bleeding or bad-smelling discharge",
      es: "Sangrado vaginal abundante o flujo con mal olor",
      hi: "योनि से बहुत ज़्यादा खून या बदबूदार स्राव",
      zh: "阴道大量出血或有异味的分泌物",
      ta: "பிறப்புறுப்பில் அதிக இரத்தப்போக்கு அல்லது துர்நாற்றமுள்ள கசிவு",
    },
  },
  {
    id: "movement",
    stage: "pregnant",
    say: "My baby has stopped moving or is moving less than usual.",
    name: {
      en: "Baby's movement stopping or slowing",
      es: "El bebé dejó de moverse o se mueve menos",
      hi: "बच्चे की हरकत रुकना या कम होना",
      zh: "胎动停止或减少",
      ta: "குழந்தையின் அசைவு நின்றுவிட்டது அல்லது குறைந்துவிட்டது",
    },
  },
  {
    id: "headache",
    stage: "both",
    say: "I have a headache that won't go away or is getting worse.",
    name: {
      en: "Headache that won't go away or gets worse",
      es: "Dolor de cabeza que no desaparece o empeora",
      hi: "सिरदर्द जो ठीक नहीं होता या बढ़ता जाता है",
      zh: "头痛不消退或加重",
      ta: "நீங்காத அல்லது மோசமாகிக்கொண்டே போகும் தலைவலி",
    },
  },
  {
    id: "vision",
    stage: "both",
    say: "I have changes in my vision.",
    name: {
      en: "Changes in your vision",
      es: "Cambios en la vista",
      hi: "नज़र में बदलाव",
      zh: "视力变化",
      ta: "பார்வையில் மாற்றங்கள்",
    },
  },
  {
    id: "dizzy",
    stage: "both",
    say: "I feel dizzy or I have fainted.",
    name: {
      en: "Dizziness or fainting",
      es: "Mareos o desmayos",
      hi: "चक्कर आना या बेहोशी",
      zh: "头晕或昏厥",
      ta: "தலைச்சுற்றல் அல்லது மயக்கம்",
    },
  },
  {
    id: "swelling-face",
    stage: "both",
    say: "I have extreme swelling of my hands or face.",
    name: {
      en: "Extreme swelling of your hands or face",
      es: "Hinchazón extrema de las manos o la cara",
      hi: "हाथों या चेहरे पर बहुत ज़्यादा सूजन",
      zh: "手部或面部严重肿胀",
      ta: "கைகள் அல்லது முகத்தில் அதிகமான வீக்கம்",
    },
  },
  {
    id: "belly",
    stage: "both",
    say: "I have severe belly pain that doesn't go away.",
    name: {
      en: "Severe belly pain that doesn't go away",
      es: "Dolor de barriga intenso que no desaparece",
      hi: "पेट में तेज़ दर्द जो ठीक नहीं होता",
      zh: "严重腹痛且不消退",
      ta: "நீங்காத கடுமையான வயிற்றுவலி",
    },
  },
  {
    id: "fever",
    stage: "both",
    say: "I have a fever of 100.4°F (38°C) or higher.",
    name: {
      en: "Fever of 100.4°F (38°C) or higher",
      es: "Fiebre de 100.4 °F (38 °C) o más",
      hi: "100.4°F (38°C) या उससे ज़्यादा बुखार",
      zh: "发热达到或超过 38°C (100.4°F)",
      ta: "100.4°F (38°C) அல்லது அதற்கு மேல் காய்ச்சல்",
    },
  },
  {
    id: "vomiting",
    stage: "both",
    say: "I have severe nausea and I keep throwing up.",
    name: {
      en: "Severe nausea and throwing up",
      es: "Náuseas y vómitos intensos",
      hi: "बहुत ज़्यादा मतली और उल्टी",
      zh: "严重恶心和呕吐",
      ta: "கடுமையான குமட்டல் மற்றும் வாந்தி",
    },
  },
  {
    id: "leg",
    stage: "both",
    say: "I have severe swelling, redness or pain in my leg or arm.",
    name: {
      en: "Severe swelling, redness or pain of your leg or arm",
      es: "Hinchazón, enrojecimiento o dolor intenso en la pierna o el brazo",
      hi: "टाँग या बाँह में बहुत सूजन, लालिमा या दर्द",
      zh: "腿部或手臂严重肿胀、发红或疼痛",
      ta: "கால் அல்லது கையில் கடுமையான வீக்கம், சிவத்தல் அல்லது வலி",
    },
  },
  {
    id: "tired",
    stage: "both",
    say: "I have overwhelming tiredness.",
    name: {
      en: "Overwhelming tiredness",
      es: "Cansancio abrumador",
      hi: "बहुत ज़्यादा थकान",
      zh: "极度疲倦",
      ta: "தாங்க முடியாத சோர்வு",
    },
  },
  {
    id: "harm",
    stage: "both",
    say: "I am having thoughts about harming myself or my baby.",
    name: {
      en: "Thoughts about harming yourself or your baby",
      es: "Pensamientos de hacerse daño o hacerle daño a su bebé",
      hi: "खुद को या बच्चे को नुकसान पहुँचाने के विचार",
      zh: "有伤害自己或宝宝的想法",
      ta: "உங்களையோ குழந்தையையோ காயப்படுத்தும் எண்ணங்கள்",
    },
  },
];

export const signsFor = (stage) =>
  WARNING_SIGNS.filter((s) => s.stage === "both" || s.stage === stage);

const LANGUAGE_IN_ENGLISH = {
  es: "Spanish",
  hi: "Hindi",
  zh: "Chinese",
  ta: "Tamil",
};

const STARTED = {
  today: "It started today.",
  days: "It started in the last few days.",
  week: "It started more than a week ago.",
};

/**
 * Build the English card for medical staff.
 * `urgent` is true whenever at least one CDC sign was picked. Nothing can turn it off.
 */
export function buildCard({ stage, weeks, signIds = [], started, lang = "en" }) {
  const picked = signsFor(stage).filter((s) => signIds.includes(s.id));
  const urgent = picked.length > 0;
  return {
    urgent,
    who:
      stage === "after"
        ? "I was pregnant within the last year."
        : weeks
          ? `I am ${weeks} ${Number(weeks) === 1 ? "week" : "weeks"} pregnant.`
          : "I am pregnant.",
    symptoms: urgent
      ? picked.map((s) => s.say)
      : ["Something does not feel right."],
    started: STARTED[started] || "",
    source: urgent
      ? "The CDC lists this as an urgent maternal warning sign."
      : "",
    ask: urgent ? "I need to be checked now." : "I would like to be checked, please.",
    interpreter: LANGUAGE_IN_ENGLISH[lang]
      ? `I speak ${LANGUAGE_IN_ENGLISH[lang]}. I need a medical interpreter, please.`
      : "",
  };
}

export const cardToSpeech = (c) =>
  [c.who, ...c.symptoms, c.started, ...(c.extra || []), c.ask, c.interpreter].filter(Boolean).join(" ");
