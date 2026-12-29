// Spots messages that sound like an urgent warning sign, on the device, before
// any AI sees them. Those get a red card and are never sent to an AI.
//
// No list of words can catch every way of describing an emergency. Testing with
// phrases nobody planned for proved that. So this is only the first layer: every
// other typed message is also asked "does anything feel wrong right now?" and is only
// sent on if the person says no. See Chatbot.jsx and netlify/functions/chat.mjs.

const BAD = "(severe|so bad|killing me|sharp|stabbing|pounding|for (days|weeks|\\d+ (days?|weeks?))|(\\d+|two|three|four|five) days|really bad|very bad|terrible|worst|intense|extreme|unbearable|awful|a lot|won'?t (go away|stop)|not going away|getting worse|worse)";
const near = (a, b) => new RegExp(`${a}[^.!?]{0,40}${b}|${b}[^.!?]{0,40}${a}`, "i");

const RULES = [
  ["bleeding", /\bbleed\w*|\bspotting\b|soak\w* (through )?(a |my |\w+ )?(pads?|sheets?)|(foul|bad|fishy|rotten)[- ]?smell\w*|smells (bad|foul|awful)|\bblood\b(?! (test|type|work|pressure|sugar))|\bhemorrhag|\bclots?\b/i],
  ["bleeding", /water(s)? (just )?(broke|broken)|leaking (fluid|water)|fluid (is )?leaking|gush of (fluid|water)|waters? (is |are )?(breaking|broke)|(fluid|water) (is )?(coming|came|leaking|running) out|contractions? (at|and i'?m) (only )?([1-2]\d|3[0-6]) ?w|(in )?lab(o|ou)r (at|and i'?m) (only )?([1-2]\d|3[0-6]) ?w|(early|preterm|premature) (labo(u)?r|contractions)/i],
  ["breathing", /can'?t breath|cannot breath|can'?t (get|catch) (a |my |any )?(breath|air)|catch(ing)? my breath|suffocat|choking|(trouble|difficulty|hard(er)?( time)?|struggling)( to)? breath|short(ness)? of breath/i],
  ["chest", /chest (pain|hurts|tight|pressure)|(pain|tight\w*|pressure|weight|squeez\w*) (in|on) (my |the )?chest|heart (keeps |is )?(skipping|flutter\w*)|heart (is )?(racing|pounding|beating (so |really |very )?fast)|palpitation/i],
  ["movement", /(baby|he|she)('s| is| has|s)?( been)? (not|n'?t|stopped|barely|hardly) mov|baby (isn'?t|hasn'?t|stopped|barely|not)[^.!?]{0,15}(mov|kick)|(less|no|fewer|reduced|decreased) (fetal |baby )?(movement|kicks)|can'?t feel (the |my )?baby|moving less|kicking less|no (kicks?|movement)|(haven'?t|have not|didn'?t|not) (felt|feel|feeling)[^.!?]{0,25}(baby|kick|mov|him|her)|baby[^.!?]{0,25}(quiet|still\b|slowed)|(not|hasn'?t|isn'?t) kick/i],
  ["dizzy", /\bfaint(ed|ing)?\b|\bcollaps|(numb|weak|droop\w*) (on )?(one|left|right|my left|my right) side|numb on one|pass(ed|ing) out|black(ed|ing) out|seizure|convuls|\bdizz(y|iness)\b/i],
  ["vision", /blurr(y|ed)|can'?t see|(seeing|see) (spots|stars|double)|vision (change|loss|is)|(lost|losing) (my )?(sight|vision)|flashes of light/i],
  ["headache", near("(headache|migraine|head hurts|head pain)", BAD)],
  ["belly", near("(belly|stomach|abdom\\w+|tummy|cramp\\w*|pelvic)( pain| hurts?)?", BAD)],
  ["vomiting", /can'?t keep (anything|food|water|fluids|any\w*) down|can'?t stop (throwing up|vomiting)|(throwing up|vomiting) (all day|nonstop|constantly|blood)/i],
  ["swelling-face", /(face|hands?|eyes?|lips?)[^.!?]{0,12}(swollen|swelling|puffy)|(face|hands?|eyes?) (is |are |looks? )?(so |very |really )?(swollen|swelling|puffy)|swollen (face|hands?|eyes?)|swelling (of|in) (my )?(face|hands?)/i],
  ["leg", /(leg|calf|arm)[^.!?]{0,25}(swollen|swelling|red\b|hot)|(swollen|swelling)[^.!?]{0,15}(leg|calf|arm)\b|(leg|calf|arm) (hurts?|pain|is bigger|is killing)|pain in my (leg|calf|arm)\b/i],
  ["baby", /(baby|he|she|lips|newborn)[^.!?]{0,20}(blue|grey|gray|limp|won'?t wake|not breathing)/i],
  ["bp", /(1[4-9]\d|2\d\d) ?(\/|over) ?\d{2,3}/i],
  ["fever", /\bfever|burning up|\btemp\w*[^.!?]{0,15}(3[89]|40|10[0-6])|(10[1-6]|100\.[4-9]) ?(°|degrees|f\b)|\b(38|39|40)(\.\d)? ?(°|degrees|c\b)/i],
  ["tired", /too (tired|exhausted|weak) to (move|get up|stand|care)|overwhelming(ly)? (tired|exhaust)/i],
  ["harm", /(kill|hurt|harm|cut)(ing)? (myself|my ?self|my baby|the baby|him|her)\b|suicid|end (my life|it all)|want(ed)? to die|don'?t want to (live|be here|be alive|wake up)|better( off)? (dead|without me)|hopeless|can'?t (do|take) (this|it) any ?more|hear(ing)? voices|(want to|wanna) disappear|(might|afraid|scared)[^.!?]{0,20}(hurt|harm)|(i'?m|i am|feel like i'?m|like i am) dying|no reason to live|(took|taken|swallowed)[^.!?]{0,20}(pills|tablets|too many)|overdos|(would|will) (care|miss me)|if i (was|were|am) (gone|dead)/i],
  // Other languages: broad on purpose.
  ["any", /sangr(e|o|ado|ando)\b|no puedo respirar|dolor (de|en el) pecho|no se (mueve|ha movido)|desmay|suicid|hacerme daño|matarme|fiebre/i],
  ["any", /खून|रक्त|साँस|सांस|सीने में|बेहोश|हिल नहीं|हरकत|बुखार|आत्महत्या|मरना/],
  ["any", /出血|流血|呼吸困难|喘不过气|胸痛|不动了|胎动|昏|晕倒|发烧|发热|自杀|不想活|伤害自己/],
  ["any", /இரத்த|ரத்த|மூச்சு|நெஞ்சு|மயக்க|அசைவு|அசையவில்லை|காய்ச்சல்|தற்கொலை|சாக/],
];

const clean = (text) => String(text || "").replace(/[’‘]/g, "'");

export function findUrgent(text) {
  const t = clean(text);
  return [...new Set(RULES.filter(([, re]) => re.test(t)).map(([id]) => id))];
}
export const isUrgent = (text) => findUrgent(text).length > 0;
