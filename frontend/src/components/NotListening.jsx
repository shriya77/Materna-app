import { useEffect, useState } from "react";
import { Phone, Share2 } from "lucide-react";
import {
  MIN,
  STEPS,
  RIGHTS_URL,
  duration,
  buildEscalation,
  parseReading,
  bpStatus,
  buildBpCard,
  timeline,
  timelineText,
} from "@/lib/escalate";
import { StaffCard, primary, secondary } from "@/components/HearMe";

const BP_TEXT = { low: "bpLow", once: "bpOnce", confirmed: "bpConfirmed", watch: "bpWatch" };

export function NotListening({
  t, tag, card, signsPicked, help, setHelp, country, emergencyNumber, headingRef, onBack, onRestart,
}) {
  const [now, setNow] = useState(() => Date.now());
  const [showing, setShowing] = useState(null);
  const [top, setTop] = useState("");
  const [bottom, setBottom] = useState("");
  const [bad, setBad] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 5000);
    document.addEventListener("visibilitychange", tick); // catch up after the phone was locked
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const { toldAt, index, helped, log, readings } = help;
  const step = STEPS[index];
  const bp = bpStatus(readings);
  const events = timeline(log);

  const update = (patch, event) =>
    setHelp((h) => ({ ...h, ...patch, log: event ? [...h.log, { at: Date.now(), ...event }] : h.log }));

  const setTold = (minutes) => {
    const at = Date.now() - minutes * MIN;
    setNow(Date.now());
    setHelp((h) => ({ ...h, toldAt: at, log: [...h.log.filter((e) => e.type !== "told"), { type: "told", at }] }));
  };

  const show = (which) => {
    setNow(Date.now());
    if (which !== "bp" && which !== "timeline") update({ helped: false }, { type: which });
    setShowing(which);
  };

  const addReading = (e) => {
    e.preventDefault();
    const r = parseReading(top, bottom);
    setBad(!r);
    if (!r) return;
    const at = Date.now();
    setNow(at);
    setHelp((h) => ({
      ...h,
      readings: [...h.readings, { ...r, at }],
      log: [...h.log, { type: "bp", at, ...r }],
    }));
    setTop("");
    setBottom("");
  };

  const share = async () => {
    const text = timelineText(card, log);
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      /* they closed the share sheet */
    }
  };

  const staffCard =
    showing === "bp"
      ? buildBpCard({ card, readings, now, signsPicked })
      : showing === "timeline"
        ? { ...card, ask: "", source: "", extra: [] }
        : showing && buildEscalation({ card, step: showing, toldAt, now, country });

  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="text-center font-serif text-2xl outline-none sm:text-3xl">
        {t.nlTitle}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-center">
        {t.away}{" "}
        <a href={`tel:${emergencyNumber}`} className="whitespace-nowrap font-bold underline">
          {emergencyNumber}
        </a>
      </p>

      <button
        type="button"
        onClick={() => show("worse")}
        className="mt-5 min-h-14 w-full rounded-2xl bg-[#a3142a] px-6 py-3 text-lg font-bold text-white transition hover:bg-[#861022]"
      >
        {t.worse}
      </button>

      <div className="mt-5 rounded-2xl bg-white/80 p-5 text-center">
        <p className="font-semibold">{t.told}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {[0, 15, 30, 60].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setTold(m)}
              className="min-h-11 rounded-full border border-[#234451]/30 bg-white px-4 text-sm font-medium hover:border-[#234451]"
            >
              {m === 0 ? t.now0 : `${m === 60 ? "≥ " : ""}${duration(m * MIN, tag)}`}
            </button>
          ))}
        </div>
        {toldAt > 0 && (
          <p className="mt-4">
            <span className="block text-sm">{t.waited}</span>
            <span className="block text-4xl font-bold tabular-nums">{duration(now - toldAt, tag)}</span>
          </p>
        )}
      </div>

      {helped ? (
        <p role="status" className="mt-5 rounded-2xl bg-white/80 p-5 text-center text-lg font-semibold">
          {t.helpedMsg}
        </p>
      ) : null}

      <div className="mt-5 rounded-2xl border-2 border-[#234451] bg-white p-5 text-center">
        <p aria-hidden className="text-sm font-semibold">
          {index + 1} / {STEPS.length}
        </p>
        <h3 className="mt-1 text-xl font-bold">{t[step]}</h3>
        <button type="button" onClick={() => show(step)} className={`${primary} mt-4 min-h-14 w-full text-lg`}>
          {t.showWords}
        </button>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={secondary}
            disabled={index === STEPS.length - 1}
            onClick={() => update({ index: index + 1, helped: false })}
          >
            {t.still}
          </button>
          <button type="button" className={secondary} disabled={helped} onClick={() => update({ helped: true }, { type: "helped" })}>
            {t.helped}
          </button>
        </div>
        {index === STEPS.length - 1 && <p className="mt-3">{t.last}</p>}
        {index > 0 && (
          <button type="button" className="mt-3 text-sm underline" onClick={() => update({ index: index - 1 })}>
            {t.back}
          </button>
        )}
      </div>

      {country === "US" && (
        <p className="mt-4 text-center text-sm">
          {t.rights}{" "}
          <a href={RIGHTS_URL} target="_blank" rel="noreferrer" className="font-semibold underline">
            {t.rightsLink}
          </a>
        </p>
      )}

      <section className="mt-6 rounded-2xl bg-white/80 p-5">
        <h3 className="text-center text-xl font-bold">{t.bp}</h3>
        <p className="mt-1 text-center text-sm">{t.bpHelp}</p>
        <form onSubmit={addReading} className="mt-4 flex flex-wrap items-end justify-center gap-3">
          {[
            [t.top, top, setTop],
            [t.bottom, bottom, setBottom],
          ].map(([label, value, set]) => (
            <label key={label} className="text-sm">
              <span className="block">{label}</span>
              <input
                inputMode="numeric"
                value={value}
                onChange={(e) => {
                  set(e.target.value.replace(/\D/g, "").slice(0, 3));
                  setBad(false);
                }}
                className="mt-1 w-28 rounded-xl border border-[#234451]/40 bg-white px-3 py-2 text-center text-xl"
              />
            </label>
          ))}
          <button type="submit" className={primary} disabled={!top || !bottom}>
            {t.add}
          </button>
        </form>
        {bad && (
          <p role="alert" className="mt-3 text-center font-semibold text-[#a3142a]">
            {t.bpBad}
          </p>
        )}
        {bp.state !== "none" && (
          <div role="status" className="mt-4 text-center">
            <p className={`text-lg font-semibold ${bp.state === "low" ? "" : "text-[#a3142a]"}`}>
              {readings[readings.length - 1].sys}/{readings[readings.length - 1].dia}
            </p>
            <p className="mt-1">{t[BP_TEXT[bp.state]]}</p>
            {bp.state !== "low" && (
              <button
                type="button"
                onClick={() => show("bp")}
                className="mt-3 min-h-14 w-full rounded-2xl bg-[#a3142a] px-6 py-3 text-lg font-bold text-white hover:bg-[#861022]"
              >
                {t.bpShow}
              </button>
            )}
          </div>
        )}
      </section>

      {events.length > 0 && (
        <section className="mt-6 rounded-2xl bg-white/80 p-5">
          <h3 className="text-center text-xl font-bold">{t.timeline}</h3>
          <Events events={events} className="mt-3" />
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button type="button" className={secondary} onClick={() => show("timeline")}>
              {t.show}
            </button>
            <button type="button" className={`${secondary} inline-flex items-center gap-2`} onClick={share}>
              <Share2 aria-hidden className="h-5 w-5" /> {copied ? t.copied : t.share}
            </button>
          </div>
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={secondary} onClick={onBack}>
          {t.back}
        </button>
        <a href={`tel:${emergencyNumber}`} className="inline-flex items-center gap-2 px-3 py-2 font-semibold underline">
          <Phone aria-hidden className="h-4 w-4" /> {t.call} {emergencyNumber}
        </a>
        <button type="button" className="px-3 py-2 font-medium underline" onClick={onRestart}>
          {t.again}
        </button>
      </div>

      {staffCard && (
        <StaffCard card={staffCard} t={t} tag={tag} onClose={() => setShowing(null)}>
          {showing === "timeline" && <Events events={events} className="mt-6 text-2xl sm:text-3xl" />}
        </StaffCard>
      )}
    </>
  );
}

// Always in English: this list is for staff and family to read.
function Events({ events, className }) {
  return (
    <ol lang="en" className={`mx-auto w-fit space-y-1.5 text-left ${className}`}>
      {events.map((e, i) => (
        <li key={i} className="flex gap-3">
          <span className="shrink-0 font-semibold tabular-nums">{e.time}</span>
          <span>{e.text}</span>
        </li>
      ))}
    </ol>
  );
}
