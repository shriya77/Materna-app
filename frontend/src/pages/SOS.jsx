import { useState } from "react";
import { MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StarStill } from "@/components/StarStill.jsx";
import { HearMe } from "@/components/HearMe";
import { COUNTRIES, guessCountry } from "@/lib/emergency";
import bgVideo from "@/assets/sky1.mp4";

const box =
  "flex h-full flex-col rounded-2xl border border-white/60 bg-white/75 p-6 text-[#234451] shadow-xl backdrop-blur-md";
const action =
  "mt-auto inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white transition";

const readDoctor = () => {
  try {
    return localStorage.getItem("maternaDoctorPhone") || "";
  } catch {
    return "";
  }
};

const SOS = () => {
  const [country, setCountry] = useState(() => guessCountry());
  const [doctor, setDoctor] = useState(readDoctor);
  const [draft, setDraft] = useState(doctor);
  const [editing, setEditing] = useState(!doctor);
  const number = COUNTRIES[country]?.[1] || "112";

  const saveDoctor = (e) => {
    e.preventDefault();
    const clean = draft.replace(/[^\d+]/g, "");
    if (clean.length < 5) return;
    setDoctor(draft.trim());
    setEditing(false);
    try {
      localStorage.setItem("maternaDoctorPhone", draft.trim());
    } catch {
      /* storage can be blocked; the number still works until the page closes */
    }
  };

  return (
    <>
      <Navbar />
      <video
        autoPlay
        muted
        loop
        playsInline
        aria-hidden
        className="fixed left-0 top-0 -z-20 h-screen w-full object-cover"
      >
        <source src={bgVideo} type="video/mp4" />
      </video>
      <div className="fixed left-0 top-0 -z-10 h-screen w-full bg-white/40 backdrop-blur-sm" />
      <StarStill />

      <main className="mx-auto min-h-screen max-w-5xl px-4 pb-16 pt-28 sm:pt-32">
        <HearMe emergencyNumber={number} country={country} />

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <section className={box}>
            <h2 className="text-lg font-semibold">Emergency number</h2>
            <label className="mb-4 mt-2 block text-sm">
              Country
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#234451]/40 bg-white px-3 py-2 text-base"
              >
                <option value="">Somewhere else</option>
                {Object.entries(COUNTRIES)
                  .sort((a, b) => a[1][0].localeCompare(b[1][0]))
                  .map(([code, [name]]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
              </select>
              {!country && (
                <span className="mt-2 block">112 works in many countries. Use your local number if you know it.</span>
              )}
            </label>
            <a href={`tel:${number}`} className={`${action} bg-[#a3142a] hover:bg-[#861022]`}>
              <Phone aria-hidden className="h-5 w-5" /> Call {number}
            </a>
          </section>

          <section className={box}>
            <h2 className="text-lg font-semibold">Your doctor or midwife</h2>
            {editing ? (
              <form onSubmit={saveDoctor} className="mt-2 flex h-full flex-col">
                <label className="mb-4 block text-sm">
                  Phone number (saved only on this device)
                  <input
                    type="tel"
                    autoComplete="off"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#234451]/40 bg-white px-3 py-2 text-base"
                  />
                </label>
                <button type="submit" className={`${action} bg-[#234451] hover:bg-[#1b343f]`}>
                  Save number
                </button>
              </form>
            ) : (
              <>
                <p className="mb-4 mt-2 text-sm">
                  {doctor}{" "}
                  <button type="button" onClick={() => setEditing(true)} className="underline">
                    Change
                  </button>
                </p>
                <a
                  href={`tel:${doctor.replace(/[^\d+]/g, "")}`}
                  className={`${action} bg-[#234451] hover:bg-[#1b343f]`}
                >
                  <Phone aria-hidden className="h-5 w-5" /> Call
                </a>
              </>
            )}
          </section>

          <section className={box}>
            <h2 className="text-lg font-semibold">Nearest hospital</h2>
            <p className="mb-4 mt-2 text-sm">Opens Google Maps with emergency rooms near you.</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=hospital+emergency+room+near+me"
              target="_blank"
              rel="noreferrer"
              className={`${action} bg-[#234451] hover:bg-[#1b343f]`}
            >
              <MapPin aria-hidden className="h-5 w-5" /> Find a hospital
            </a>
          </section>
        </div>

        <p className="mx-auto mt-10 max-w-2xl rounded-2xl bg-white/75 p-5 text-center text-sm leading-relaxed text-[#234451]">
          <strong className="block">Student project, not a medical service</strong>
          Hear Me uses the CDC&apos;s list of urgent maternal warning signs. It can&apos;t diagnose anything and
          hasn&apos;t been reviewed by a clinician yet. Your answers stay on this device and are
          cleared when you close the tab or tap Start over.
        </p>
      </main>
      <Footer />
    </>
  );
};

export default SOS;
