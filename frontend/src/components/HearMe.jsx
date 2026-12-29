import { useEffect, useRef, useState } from "react";
import { Phone, Volume2, X, Check, ExternalLink, Megaphone } from "lucide-react";
import { signsFor, buildCard, cardToSpeech } from "@/lib/warningSigns";
import { LANGS, OFFICIAL, T } from "@/lib/hearMeStrings";
import { NotListening } from "@/components/NotListening";

export const primary =
  "rounded-xl bg-[#234451] px-6 py-3 font-semibold text-white transition hover:bg-[#1b343f] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234451]";
export const secondary =
  "rounded-xl border border-[#234451]/40 bg-white/70 px-6 py-3 font-semibold text-[#234451] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234451]";

function readLang() {
  try {
    const saved = localStorage.getItem("maternaHearMeLang");
    if (T[saved]) return saved;
  } catch {
    /* storage can be blocked */
  }
  const code = (navigator.language || "en").slice(0, 2);
  return T[code] ? code : "en";
}

// Kept for this tab only, so the clock survives a locked phone or a reload.
const SESSION = "maternaHearMe";
const EMPTY_HELP = { toldAt: 0, index: 0, helped: false, log: [], readings: [] };
function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION)) || {};
  } catch {
    return {};
  }
}

export function HearMe({ emergencyNumber, country }) {
  const [saved] = useState(readSession);
  const [lang, setLang] = useState(readLang);
  const [step, setStep] = useState(saved.step || "start");
  const [stage, setStage] = useState(saved.stage || "");
  const [weeks, setWeeks] = useState(saved.weeks || "");
  const [signIds, setSignIds] = useState(saved.signIds || []);
  const [other, setOther] = useState(saved.other || false);
  const [started, setStarted] = useState(saved.started || "");
  const [help, setHelp] = useState(saved.help || EMPTY_HELP);
  const [showing, setShowing] = useState(false);
  const headingRef = useRef(null);
  const moved = useRef(false);

  const t = T[lang];
  const tag = LANGS.find((l) => l.id === lang).tag;
  const card = buildCard({ stage, weeks, signIds, started, lang });
  const picked = signsFor(stage).filter((s) => signIds.includes(s.id));

  // Move focus to the new heading so screen readers announce each step
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
    moved.current = true;
  }, [step]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION, JSON.stringify({ step, stage, weeks, signIds, other, started, help }));
    } catch {
      /* storage can be blocked; everything still works until a reload */
    }
  }, [step, stage, weeks, signIds, other, started, help]);

  const changeLang = (id) => {
    setLang(id);
    try {
      localStorage.setItem("maternaHearMeLang", id);
    } catch {
      /* storage can be blocked */
    }
  };

  const chooseStage = (value) => {
    setStage(value);
    setSignIds((ids) => ids.filter((id) => signsFor(value).some((s) => s.id === id)));
  };

  const toggle = (id) =>
    setSignIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const restart = () => {
    setStep("start");
    setStage("");
    setWeeks("");
    setSignIds([]);
    setOther(false);
    setStarted("");
    setHelp(EMPTY_HELP);
  };

  return (
    <section
      lang={tag}
      aria-label={t.title}
      className="mx-auto w-full max-w-3xl rounded-3xl border border-white/60 bg-white/75 p-5 text-[#234451] shadow-xl backdrop-blur-md sm:p-9"
    >
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            lang={l.tag}
            aria-pressed={lang === l.id}
            onClick={() => changeLang(l.id)}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium transition ${
              lang === l.id
                ? "border-[#234451] bg-[#234451] text-white"
                : "border-[#234451]/30 bg-white/60 hover:bg-white"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {step === "start" && (
        <>
          <h1 className="text-center font-serif text-4xl sm:text-5xl">{t.title}</h1>
          <p className="mx-auto mt-3 max-w-xl text-center text-lg">{t.sub}</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-8 text-center text-xl font-semibold outline-none">
            {t.q1}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["pregnant", "after"].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={stage === value}
                onClick={() => chooseStage(value)}
                className={`min-h-16 rounded-2xl border-2 px-5 py-4 text-lg font-semibold transition ${
                  stage === value
                    ? "border-[#234451] bg-[#fabdb5]/60"
                    : "border-[#234451]/20 bg-white/80 hover:border-[#234451]/50"
                }`}
              >
                {t[value]}
              </button>
            ))}
          </div>
          {stage === "pregnant" && (
            <label className="mt-5 flex flex-wrap items-center justify-center gap-3 text-lg">
              {t.weeks}
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="43"
                value={weeks}
                onChange={(e) => {
                  const n = e.target.value.replace(/\D/g, "").slice(0, 2);
                  setWeeks(n === "" ? "" : String(Math.min(43, Math.max(1, Number(n)))));
                }}
                className="w-24 rounded-xl border border-[#234451]/40 bg-white px-3 py-2 text-center text-xl"
              />
            </label>
          )}
          <div className="mt-7 flex justify-center">
            <button type="button" className={primary} disabled={!stage} onClick={() => setStep("signs")}>
              {t.next}
            </button>
          </div>
        </>
      )}

      {step === "signs" && (
        <>
          <h2 ref={headingRef} tabIndex={-1} className="text-center font-serif text-2xl outline-none sm:text-3xl">
            {t.q2}
          </h2>
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {signsFor(stage).map((s) => (
              <li key={s.id}>
                <Option on={signIds.includes(s.id)} onClick={() => toggle(s.id)}>
                  <span className="block font-semibold">{s.name[lang]}</span>
                  {lang !== "en" && (
                    <span lang="en" className="block text-sm opacity-75">
                      {s.name.en}
                    </span>
                  )}
                </Option>
              </li>
            ))}
            <li>
              <Option on={other} onClick={() => setOther((v) => !v)}>
                <span className="block font-semibold">{t.other}</span>
                {lang !== "en" && (
                  <span lang="en" className="block text-sm opacity-75">
                    {T.en.other}
                  </span>
                )}
              </Option>
            </li>
          </ul>
          <div className="sticky bottom-0 -mx-5 mt-6 flex justify-between gap-3 rounded-b-3xl border-t border-[#234451]/15 bg-white px-5 py-3 sm:-mx-9 sm:px-9">
            <button type="button" className={secondary} onClick={() => setStep("start")}>
              {t.back}
            </button>
            <button
              type="button"
              className={primary}
              disabled={!signIds.length && !other}
              onClick={() => setStep("result")}
            >
              {t.done}
            </button>
          </div>
        </>
      )}

      {step === "result" && (
        <>
          <div
            role="alert"
            className={`rounded-2xl p-5 text-center sm:p-6 ${
              card.urgent ? "bg-[#a3142a] text-white" : "bg-[#234451] text-white"
            }`}
          >
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">
              {card.urgent ? t.now : t.soon}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-lg">{card.urgent ? t.nowBody : t.soonBody}</p>
            {card.urgent && (
              <a
                href={`tel:${emergencyNumber}`}
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-lg font-bold text-[#a3142a]"
              >
                <Phone aria-hidden className="h-5 w-5" /> {t.call} {emergencyNumber}
              </a>
            )}
          </div>

          {signIds.includes("harm") && (
            <div className="mt-4 rounded-2xl border-2 border-[#234451]/30 bg-white p-5 text-center">
              <p className="text-lg">{t.harm}</p>
              {country === "US" ? (
                <div className="mt-3 flex flex-wrap justify-center gap-3">
                  <a className={primary} href="tel:988">988</a>
                  <a className={primary} href="tel:18338526262">1-833-852-6262</a>
                </div>
              ) : (
                <a
                  className={`${primary} mt-3 inline-block`}
                  href="https://findahelpline.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  findahelpline.com
                </a>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowing(true)}
            className="mt-5 min-h-16 w-full rounded-2xl bg-[#fabdb5] px-6 py-4 text-xl font-bold text-[#234451] shadow-md transition hover:bg-[#f7a99f]"
          >
            {t.show}
          </button>

          <button
            type="button"
            onClick={() => setStep("help")}
            className={`${secondary} mt-3 flex min-h-14 w-full items-center justify-center gap-2 text-lg`}
          >
            <Megaphone aria-hidden className="h-5 w-5" /> {t.nl}
          </button>

          <div className="mt-6 text-center">
            <p className="font-semibold">{t.when}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {["today", "days", "week"].map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={started === k}
                  onClick={() => setStarted(started === k ? "" : k)}
                  className={`min-h-11 rounded-full border px-4 text-sm font-medium ${
                    started === k
                      ? "border-[#234451] bg-[#234451] text-white"
                      : "border-[#234451]/30 bg-white/70 hover:bg-white"
                  }`}
                >
                  {t[k]}
                </button>
              ))}
            </div>
          </div>

          {lang !== "en" && (
            <div className="mt-6 rounded-2xl bg-white/80 p-5">
              <p className="text-sm font-semibold opacity-75">{t.yourWords}</p>
              <p className="mt-2 text-lg">
                {stage === "after" ? t.after : weeks ? t.weeksLine(weeks) : t.pregnant}
              </p>
              <ul className="mt-1 list-disc pl-6 text-lg">
                {picked.length ? picked.map((s) => <li key={s.id}>{s.name[lang]}</li>) : <li>{t.other}</li>}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button type="button" className={secondary} onClick={() => setStep("signs")}>
              {t.back}
            </button>
            <button type="button" className="px-3 py-2 font-medium underline" onClick={restart}>
              {t.again}
            </button>
          </div>
          <a
            href={OFFICIAL[lang]}
            target="_blank"
            rel="noreferrer"
            className="mt-5 flex items-center justify-center gap-1.5 text-center text-sm underline"
          >
            {t.official} <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
          </a>
        </>
      )}

      {step === "help" && (
        <NotListening
          t={t}
          tag={tag}
          card={card}
          signsPicked={picked.length > 0}
          help={help}
          setHelp={setHelp}
          country={country}
          emergencyNumber={emergencyNumber}
          headingRef={headingRef}
          onBack={() => setStep("result")}
          onRestart={restart}
        />
      )}

      {showing && <StaffCard card={card} t={t} tag={tag} onClose={() => setShowing(false)} />}
    </section>
  );
}

function Option({ on, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-full min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${
        on ? "border-[#234451] bg-[#fabdb5]/60" : "border-[#234451]/20 bg-white/80 hover:border-[#234451]/50"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-[#234451] ${
          on ? "bg-[#234451] text-white" : "bg-white"
        }`}
      >
        {on && <Check className="h-4 w-4" />}
      </span>
      <span>{children}</span>
    </button>
  );
}

// Full-screen English card. Big, high contrast, readable at arm's length.
export function StaffCard({ card, t, tag, onClose, children }) {
  const ref = useRef(null);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (canSpeak) window.speechSynthesis.cancel();
    };
  }, [canSpeak]);

  const speak = () => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(cardToSpeech(card));
    u.lang = "en-US";
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="staff-card-title"
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-white p-0 text-[#10242c]"
    >
      <div className="mx-auto flex min-h-full max-w-4xl flex-col px-5 py-5 sm:px-10 sm:py-8">
        <div lang={tag} className="flex justify-between gap-3">
          {canSpeak ? (
            <button type="button" onClick={speak} className={`${secondary} inline-flex items-center gap-2`}>
              <Volume2 aria-hidden className="h-5 w-5" /> {t.speak}
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={onClose} className={`${secondary} inline-flex items-center gap-2`}>
            <X aria-hidden className="h-5 w-5" /> {t.close}
          </button>
        </div>
        <div lang="en" className="my-auto py-6">
          <h2 id="staff-card-title" className="text-4xl font-bold leading-tight sm:text-6xl">
            {card.who}
          </h2>
          <ul className="mt-5 space-y-3 text-3xl leading-snug sm:text-5xl">
            {card.symptoms.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          {card.started && <p className="mt-5 text-2xl font-semibold sm:text-4xl">{card.started}</p>}
          {card.extra?.map((line) => (
            <p key={line} className="mt-4 text-2xl sm:text-3xl">
              {line}
            </p>
          ))}
          {children}
          {card.ask && <p
            className={`mt-6 inline-block rounded-2xl px-5 py-3 text-3xl font-bold text-white sm:text-5xl ${
              card.urgent ? "bg-[#a3142a]" : "bg-[#234451]"
            }`}
          >
            {card.ask}
          </p>}
          {card.interpreter && <p className="mt-6 text-2xl font-semibold sm:text-3xl">{card.interpreter}</p>}
          {card.source && <p className="mt-6 text-base sm:text-lg">{card.source}</p>}
        </div>
      </div>
    </dialog>
  );
}
