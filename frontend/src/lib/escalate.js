// "They're not listening": what to show staff when the first card didn't work.
// Fixed wording and simple clock maths. No AI.
//
// Sources
// - Order (charge nurse, doctor, supervisor or patient advocate, rapid response if
//   getting worse) follows usual hospital escalation steps.
// - Severe blood pressure: ACOG Committee Opinion 767. 160 or more over 110 or more,
//   lasting 15 minutes, treated within 30 to 60 minutes of being confirmed.
// - Right to a medical screening exam in US emergency rooms: EMTALA, cms.gov
// A clinician still needs to review all of this before real use.

export const MIN = 60_000;
export const STEPS = ["charge", "doctor", "chart"];

export const RIGHTS_URL = "https://www.cms.gov/priorities/your-patient-rights/emergency-room-rights";

const clock = (at) =>
  new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function duration(ms, tag = "en") {
  const total = Math.max(0, Math.floor(ms / MIN));
  const h = Math.floor(total / 60);
  const m = total % 60;
  const unit = (n, u) =>
    new Intl.NumberFormat(tag, { style: "unit", unit: u, unitDisplay: "long" }).format(n);
  return [h ? unit(h, "hour") : "", m || !h ? unit(m, "minute") : ""].filter(Boolean).join(" ");
}

/** The staff card for one escalation step. `card` comes from buildCard(). */
export function buildEscalation({ card, step, toldAt, now, country }) {
  const waited = now - toldAt;
  const base = {
    ...card,
    urgent: true,
    started: toldAt
      ? waited < MIN
        ? `I told staff about this at ${clock(toldAt)}.`
        : `I told staff about this at ${clock(toldAt)}. That was ${duration(waited)} ago.`
      : card.started,
    extra: [],
  };
  if (step === "charge") return { ...base, ask: "I need to speak to the charge nurse now, please." };
  if (step === "doctor")
    return {
      ...base,
      ask: "I need a doctor to examine me now.",
      extra: [
        country === "US"
          ? "I am asking for a medical screening exam. Please call the maternity (OB) team."
          : "Please call the maternity (OB) team.",
      ],
    };
  if (step === "chart")
    return {
      ...base,
      ask: "Please write this in my chart.",
      extra: [
        "Please record what I reported, when I reported it, and your response.",
        "I would also like to speak to the nursing supervisor or patient advocate.",
      ],
    };
  // Getting worse skips every step
  return { ...base, ask: "I am getting worse. I need a doctor or the rapid response team now." };
}

// ---- Blood pressure ----
export const parseReading = (top, bottom) => {
  const sys = Number(top);
  const dia = Number(bottom);
  const ok =
    Number.isInteger(sys) && Number.isInteger(dia) && sys >= 50 && sys <= 300 && dia >= 20 && dia <= 200 && sys > dia;
  return ok ? { sys, dia } : null;
};
export const isSevere = (r) => r.sys >= 160 || r.dia >= 110;

/**
 * none      no readings yet
 * low       nothing severe so far (never means "you're fine")
 * once      a severe reading that hasn't been checked again after 15 minutes
 * confirmed two severe readings at least 15 minutes apart
 * watch     was severe, latest reading is lower
 */
export function bpStatus(readings) {
  if (!readings.length) return { state: "none" };
  const severe = readings.filter(isSevere);
  if (!severe.length) return { state: "low" };
  if (!isSevere(readings[readings.length - 1])) return { state: "watch", severe };
  const second = severe.find((r) => r.at - severe[0].at >= 15 * MIN);
  return second ? { state: "confirmed", severe, confirmedAt: second.at } : { state: "once", severe };
}

export function buildBpCard({ card, readings, now, signsPicked }) {
  const s = bpStatus(readings);
  if (s.state === "none" || s.state === "low") return null;
  const line = (r) => `${r.sys}/${r.dia} at ${clock(r.at)}`;
  const out = { ...card, urgent: true, started: "", extra: signsPicked ? card.symptoms : [] };
  const source = "Severe range is 160 or higher over 110 or higher, in pregnancy and after birth (ACOG).";
  if (s.state === "confirmed") {
    const since = now - s.confirmedAt;
    return {
      ...out,
      symptoms: [
        "I have had severe blood pressure readings at least 15 minutes apart.",
        [s.severe[0], s.severe[s.severe.length - 1]].map(line).join(", then "),
      ],
      started: since >= MIN ? `Confirmed ${duration(since)} ago.` : "",
      ask: "I need treatment now.",
      source:
        "ACOG Committee Opinion 767: treat as soon as possible, within 30 to 60 minutes of confirming severe blood pressure.",
    };
  }
  const last = readings[readings.length - 1];
  if (s.state === "watch")
    return {
      ...out,
      symptoms: [`My blood pressure was ${line(s.severe[s.severe.length - 1])}.`, `The latest was ${line(last)}.`],
      ask: "Please keep checking my blood pressure.",
      source,
    };
  return {
    ...out,
    symptoms: [`My blood pressure was ${line(last)}. That is in the severe range.`],
    ask:
      now - s.severe[0].at >= 15 * MIN
        ? "Please check it again now."
        : "Please check it again within 15 minutes.",
    source,
  };
}

// ---- Timeline ----
const EVENT = {
  told: () => "Told staff about my symptoms",
  charge: () => "Showed staff a request for the charge nurse",
  doctor: () => "Showed staff a request for a doctor and the maternity team",
  chart: () => "Showed staff a request to write this in my chart",
  worse: () => "Showed staff that I am getting worse",
  helped: () => "Someone is helping me",
  bp: (e) => `Blood pressure ${e.sys}/${e.dia}`,
};
export const timeline = (log) =>
  [...log].sort((a, b) => a.at - b.at).map((e) => ({ time: clock(e.at), text: EVENT[e.type](e) }));

export const timelineText = (card, log) =>
  [card.who, ...card.symptoms, "", ...timeline(log).map((e) => `${e.time}  ${e.text}`)].join("\n");
