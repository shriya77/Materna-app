import test from "node:test";
import assert from "node:assert/strict";
import { WARNING_SIGNS, signsFor, buildCard, cardToSpeech } from "../src/lib/warningSigns.js";
import { isUrgent } from "../src/lib/urgentText.js";
import { LANGS, T, OFFICIAL } from "../src/lib/hearMeStrings.js";
import { COUNTRIES, guessCountry } from "../src/lib/emergency.js";
import { MIN, STEPS, duration, buildEscalation, parseReading, isSevere, bpStatus, buildBpCard, timeline, timelineText } from "../src/lib/escalate.js";
import chat from "../netlify/functions/chat.mjs";

test("all 15 CDC signs exist and are translated", () => {
  assert.equal(WARNING_SIGNS.length, 15);
  assert.equal(new Set(WARNING_SIGNS.map((s) => s.id)).size, 15);
  for (const s of WARNING_SIGNS) for (const l of LANGS) assert.ok(s.name[l.id], `${s.id} ${l.id}`);
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(T[l.id]).sort(), Object.keys(T.en).sort());
    assert.ok(OFFICIAL[l.id]);
  }
});

test("every single sign is urgent, for everyone it applies to", () => {
  for (const stage of ["pregnant", "after"])
    for (const s of signsFor(stage)) {
      const c = buildCard({ stage, signIds: [s.id] });
      assert.equal(c.urgent, true, s.id);
      assert.deepEqual(c.symptoms, [s.say]);
      assert.equal(c.ask, "I need to be checked now.");
    }
});

test("pregnancy-only signs don't show after pregnancy", () => {
  const after = signsFor("after").map((s) => s.id);
  assert.ok(!after.includes("movement") && !after.includes("bleeding-during") && after.includes("bleeding-after"));
});

test("card wording", () => {
  const c = buildCard({ stage: "pregnant", weeks: "34", signIds: ["bleeding-during"], started: "today", lang: "ta" });
  assert.equal(
    cardToSpeech(c),
    "I am 34 weeks pregnant. I have vaginal bleeding or fluid leaking. It started today. I need to be checked now. I speak Tamil. I need a medical interpreter, please.",
  );
  assert.equal(buildCard({ stage: "pregnant", weeks: "1", signIds: [] }).who, "I am 1 week pregnant.");
  const vague = buildCard({ stage: "after", signIds: [] });
  assert.equal(vague.urgent, false);
  assert.equal(vague.who, "I was pregnant within the last year.");
});

const URGENT = [
  "I am 34 weeks pregnant and bleeding a lot", "theres blood when i wipe", "I can't breathe", "I can’t breathe well",
  "short of breath lying down", "shortness of breath", "my chest hurts", "I have chest pain", "my heart is racing", "my heart is pounding",
  "baby isn't moving", "baby hasnt moved today", "my baby stopped moving", "I can't feel my baby move", "less movement than usual",
  "the baby is kicking less", "I fainted this morning", "I passed out", "I feel dizzy", "I'm seeing spots", "my vision is blurry",
  "worst headache of my life", "headache that won't go away", "my head hurts really bad", "severe stomach pain", "my belly pain is getting worse",
  "bad cramps that won't stop", "I can't keep water down", "I cant keep anything down", "my face is swollen", "my hands are really swollen",
  "my calf is swollen and hot", "I have a fever", "temperature of 101 degrees", "my water broke", "I think my water broke early",
  "I'm leaking fluid", "I want to hurt myself", "I don't want to be here anymore", "I think about hurting my baby", "I want to die",
  "I had a seizure", "passing clots", "too weak to stand", "estoy sangrando mucho", "no puedo respirar", "मुझे खून आ रहा है",
  "मेरा बच्चा हिल नहीं रहा", "我在出血", "宝宝不动了", "எனக்கு இரத்தப்போக்கு உள்ளது", "மூச்சு விட முடியவில்லை",
];
const CALM = [
  "I'm nervous about my glucose test", "What should I ask about my birth plan?", "I don't know what to bring up at my 20 week visit",
  "can I ask about prenatal vitamins", "questions about my first scan", "how do I choose a midwife",
  "when do people pack a hospital bag", "help me ask about breastfeeding",
];
test("urgent messages are caught before any AI", () => {
  const missed = URGENT.filter((m) => !isUrgent(m));
  assert.deepEqual(missed, []);
});
test("planning questions are never blocked as emergencies", () => {
  const planning = ["what questions should I ask about blood pressure","ask about pain relief during labor","how do I choose a midwife","I'm anxious about giving birth","what is a normal visit like","questions about contractions classes","headache medicine question","ask about swelling","my partner wants to come to the scan","when will I feel the baby kick","how to ask about postpartum depression","ask about epidurals","questions about induction","can I travel at 30 weeks"];
  assert.deepEqual(planning.filter(isUrgent), []);
});
test("ordinary questions are not treated as emergencies", () => {
  assert.deepEqual(CALM.filter(isUrgent), []);
});

test("country guess", () => {
  assert.equal(guessCountry("America/Chicago"), "US");
  assert.equal(guessCountry("Asia/Kolkata"), "IN");
  assert.equal(guessCountry("Mars/Base"), "");
  for (const [, [, n]] of Object.entries(COUNTRIES)) assert.match(n, /^\d{3,5}$/);
});

const post = (body, geo = "US") =>
  chat(new Request("http://x/api/chat", { method: "POST", body: JSON.stringify(body) }), { geo: { country: { code: geo } } });

test("chat function", async (t) => {
  const real = globalThis.fetch;
  let calls = [];
  globalThis.fetch = async (url, o) => {
    calls.push({ url, o });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: "Hi. - Question?" }] } }] }));
  };
  t.after(() => { globalThis.fetch = real; delete process.env.GEMINI_API_KEY; });

  delete process.env.GEMINI_API_KEY;
  assert.equal((await post({ message: "birth plan", agreed: true, notNow: true })).status, 503);
  process.env.GEMINI_API_KEY = "test-key";
  assert.equal((await post({ message: "birth plan" })).status, 403);
  assert.equal((await post({ message: "birth plan", agreed: true, notNow: true }, "DE")).status, 451);
  assert.equal((await post({ message: "x".repeat(801), agreed: true })).status, 400);
  assert.equal((await post({ message: 5, agreed: true })).status, 400);
  assert.deepEqual(await (await post({ message: "I'm bleeding", agreed: true })).json(), { urgent: true });
  assert.deepEqual(await (await post({ message: "ask doctor? cant pee", agreed: true })).json(), { check: true });
  assert.deepEqual(await (await post({ message: "I am bleeding", agreed: true, notNow: true })).json(), { urgent: true });
  assert.equal(calls.length, 0, "nothing above may reach the AI");
  assert.deepEqual(await (await post({ message: "birth plan", agreed: true, notNow: true })).json(), { reply: "Hi. - Question?" });
  assert.equal(calls.length, 1);
  assert.ok(!calls[0].url.includes("test-key") && calls[0].o.headers["x-goog-api-key"] === "test-key");
  globalThis.fetch = async () => new Response("{}", { status: 429 });
  assert.equal((await post({ message: "birth plan", agreed: true, notNow: true })).status, 429);
  // Overloaded twice, then the backup model answers
  let tries = [];
  globalThis.fetch = async (url) => {
    tries.push(String(url).match(/models\/(.+):/)[1]);
    return tries.length < 3
      ? new Response("{}", { status: 503 })
      : new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "ok" }] } }] }));
  };
  assert.deepEqual(await (await post({ message: "birth plan", agreed: true, notNow: true })).json(), { reply: "ok" });
  assert.equal(tries.length, 3);
  assert.notEqual(tries[2], tries[0]);
  // A bad key is not retried
  tries = 0;
  globalThis.fetch = async () => { tries++; return new Response("{}", { status: 403 }); };
  assert.equal((await post({ message: "birth plan", agreed: true, notNow: true })).status, 502);
  assert.equal(tries, 1);
  globalThis.fetch = async () => { throw new Error("down"); };
  assert.equal((await post({ message: "birth plan", agreed: true, notNow: true })).status, 502);
});

const NOW = new Date("2027-01-10T14:55:00").getTime();
const base = buildCard({ stage: "pregnant", weeks: "34", signIds: ["bleeding-during"], lang: "ta" });

test("escalation gets stronger and keeps her symptoms, clock and interpreter request", () => {
  const cards = [...STEPS, "worse"].map((step) =>
    buildEscalation({ card: base, step, toldAt: NOW - 40 * MIN, now: NOW, country: "US" }),
  );
  assert.deepEqual(cards.map((c) => c.ask), [
    "I need to speak to the charge nurse now, please.",
    "I need a doctor to examine me now.",
    "Please write this in my chart.",
    "I am getting worse. I need a doctor or the rapid response team now.",
  ]);
  for (const c of cards) {
    assert.equal(c.urgent, true);
    assert.deepEqual(c.symptoms, base.symptoms);
    assert.equal(c.started, "I told staff about this at 2:15 PM. That was 40 minutes ago.");
    assert.match(cardToSpeech(c), /I speak Tamil/);
  }
  assert.match(cards[1].extra[0], /medical screening exam/);
  assert.doesNotMatch(buildEscalation({ card: base, step: "doctor", toldAt: 0, now: NOW, country: "IN" }).extra[0], /screening/);
});

test("durations", () => {
  assert.equal(duration(30_000), "0 minutes");
  assert.equal(duration(MIN), "1 minute");
  assert.equal(duration(65 * MIN), "1 hour 5 minutes");
  assert.equal(duration(-5 * MIN), "0 minutes");
});

const r = (sys, dia, ago) => ({ sys, dia, at: NOW - ago * MIN });
test("blood pressure: either number can make it severe", () => {
  assert.ok(isSevere(r(160, 80)) && isSevere(r(130, 110)) && !isSevere(r(159, 109)));
  assert.equal(parseReading("112", "165"), null);
  assert.equal(parseReading("", "80"), null);
  assert.deepEqual(parseReading("165", "112"), { sys: 165, dia: 112 });
});
test("blood pressure: confirmed only with 15 minutes between severe readings", () => {
  assert.equal(bpStatus([]).state, "none");
  assert.equal(bpStatus([r(150, 95, 5)]).state, "low");
  assert.equal(bpStatus([r(165, 112, 14), r(168, 110, 0)]).state, "once");
  assert.equal(bpStatus([r(165, 112, 15), r(168, 110, 0)]).state, "confirmed");
  assert.equal(bpStatus([r(165, 112, 30), r(168, 110, 10), r(150, 90, 0)]).state, "watch");
  // the treatment clock starts at the confirming reading, not the newest one
  assert.equal(bpStatus([r(165, 112, 60), r(168, 110, 40), r(170, 111, 5)]).confirmedAt, NOW - 40 * MIN);
});
test("blood pressure cards", () => {
  const card = (readings) => buildBpCard({ card: base, readings, now: NOW, signsPicked: true });
  assert.equal(card([r(150, 95, 1)]), null);
  assert.equal(card([r(165, 112, 2)]).ask, "Please check it again within 15 minutes.");
  assert.equal(card([r(165, 112, 20)]).ask, "Please check it again now.");
  const c = card([r(165, 112, 40), r(168, 110, 20)]);
  assert.equal(c.ask, "I need treatment now.");
  assert.equal(c.symptoms[1], "165/112 at 2:15 PM, then 168/110 at 2:35 PM");
  assert.equal(c.started, "Confirmed 20 minutes ago.");
  assert.match(c.source, /30 to 60 minutes/);
  assert.equal(card([r(165, 112, 40), r(140, 90, 1)]).ask, "Please keep checking my blood pressure.");
});
test("timeline is in time order and readable", () => {
  const log = [{ type: "charge", at: NOW }, { type: "told", at: NOW - 40 * MIN }, { type: "bp", at: NOW - 10 * MIN, sys: 165, dia: 112 }];
  assert.deepEqual(timeline(log).map((e) => e.text), [
    "Told staff about my symptoms", "Blood pressure 165/112", "Showed staff a request for the charge nurse",
  ]);
  assert.match(timelineText(base, log), /^I am 34 weeks pregnant\.\n/);
});
