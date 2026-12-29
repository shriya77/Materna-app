import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Send, X } from "lucide-react";
import botIcon from "@/assets/botIcon.png";
import { isUrgent } from "@/lib/urgentText";

const PROBLEMS = {
  off: "The question helper isn't switched on right now.",
  region: "The question helper isn't available in your country yet.",
  busy: "The question helper is busy right now. Please try again in a minute.",
  default: "I couldn't reach the question helper just now. Please try again.",
};

const EXAMPLES = [
  "I'm nervous about my glucose test",
  "What should I ask about my birth plan?",
  "I don't know what to bring up at my 20 week visit",
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const openRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);
  useEffect(() => {
    if (open && agreed) inputRef.current?.focus();
  }, [open, agreed]);

  const add = (m) => setMessages((prev) => [...prev, { id: prev.length, ...m }]);
  const close = () => {
    setOpen(false);
    setTimeout(() => openRef.current?.focus(), 0);
  };

  // notNow: the person said nothing feels wrong right now, or tapped a ready-made example
  const send = async (raw, { notNow = false, repeat = false } = {}) => {
    const message = raw.trim();
    if (!message || busy) return;
    // Old "does anything feel wrong?" cards can't be answered later by mistake
    setMessages((prev) => prev.map((m) => ({ ...m, ask: undefined })));
    if (!repeat) {
      add({ from: "me", text: message });
      setText("");
    }

    // Checked here first, on the device. An emergency never waits for an AI.
    if (isUrgent(message)) {
      add({ from: "bot", urgent: true });
      return;
    }
    if (!notNow) {
      add({ from: "bot", check: true, ask: message });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, agreed: true, notNow }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.urgent) add({ from: "bot", urgent: true });
      else if (data.check) add({ from: "bot", check: true, ask: message });
      else if (data.reply) add({ from: "bot", text: data.reply });
      else add({ from: "bot", problem: PROBLEMS[data.error] || PROBLEMS.default });
    } catch {
      add({ from: "bot", problem: PROBLEMS.default });
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  if (!open) {
    return (
      <button
        ref={openRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open the question helper"
        className="fixed bottom-6 right-6 z-50 transition-transform hover:scale-95"
      >
        <img src={botIcon} alt="" className="h-20 w-20 object-contain" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Question helper"
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="fixed inset-0 z-[70] flex flex-col bg-[#fbf7f6] text-left text-[#234451] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(640px,calc(100dvh-3rem))] sm:w-[400px] sm:overflow-hidden sm:rounded-3xl sm:border sm:border-[#234451]/20 sm:shadow-2xl"
    >
      <header className="flex items-center gap-3 border-b border-[#234451]/15 bg-white px-4 py-3">
        <img src={botIcon} alt="" className="h-10 w-10 object-contain" />
        <div className="mr-auto">
          <h2 className="font-semibold leading-tight">Question helper</h2>
          <p className="text-xs">Gets you ready to talk to your doctor</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#234451]/10"
        >
          <X aria-hidden className="h-5 w-5" />
        </button>
      </header>

      {!agreed ? (
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <p className="text-lg font-semibold">Tell me what&apos;s on your mind. I&apos;ll turn it into questions for your doctor or midwife.</p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>I&apos;m an AI. I can&apos;t give medical advice or tell you if something is okay.</li>
            <li>
              Messages go to Google&apos;s Gemini. Google may use them to improve its products, and people there may read
              them. Don&apos;t include names or private health details.
            </li>
            <li>You need to be 18 or older.</li>
          </ul>
          <button
            type="button"
            onClick={() => setAgreed(true)}
            className="w-full rounded-xl bg-[#234451] px-5 py-3 font-semibold text-white hover:bg-[#1b343f]"
          >
            I&apos;m 18 or older and I understand
          </button>
          <p className="rounded-xl bg-[#fabdb5]/50 p-4 text-sm">
            Feel sick or worried right now?{" "}
            <Link to="/normal" onClick={() => setOpen(false)} className="font-semibold underline">
              Check the warning signs
            </Link>
          </p>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="mb-3">What would you like to ask about?</p>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => send(ex, { notNow: true })}
                    className="block w-full rounded-xl border border-[#234451]/20 bg-white px-4 py-3 text-left text-sm hover:border-[#234451]/50"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m) => (
              <Bubble key={m.id} m={m} busy={busy} onLeave={() => setOpen(false)} onNotNow={() => send(m.ask, { notNow: true, repeat: true })} />
            ))}
            {busy && <p className="text-sm">Writing your questions. This can take up to 20 seconds…</p>}
            <div ref={endRef} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="flex items-end gap-2 border-t border-[#234451]/15 bg-white p-3"
          >
            <textarea
              ref={inputRef}
              rows={2}
              maxLength={800}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(text);
                }
              }}
              aria-label="Your message"
              placeholder="What's on your mind?"
              className="flex-1 resize-none rounded-xl border border-[#234451]/30 px-3 py-2 text-base"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              aria-label="Send"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#234451] text-white disabled:opacity-40"
            >
              <Send aria-hidden className="h-5 w-5" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}

function Bubble({ m, busy, onLeave, onNotNow }) {
  if (m.from === "me")
    return (
      <p className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-[#234451] px-4 py-2.5 text-white">
        {m.text}
      </p>
    );
  if (m.urgent)
    return (
      <div role="alert" className="rounded-2xl bg-[#a3142a] p-4 text-white">
        <p className="text-lg font-bold">This could be an urgent warning sign.</p>
        <p className="mt-1">
          If it&apos;s happening now, call your doctor or go to the emergency room. If you can&apos;t get there safely,
          call your emergency number.
        </p>
        <Link
          to="/normal"
          onClick={onLeave}
          className="mt-3 block rounded-xl bg-white px-4 py-3 text-center font-bold text-[#a3142a]"
        >
          Get help and words to show staff
        </Link>
      </div>
    );
  if (m.check)
    return (
      <div className="rounded-2xl bg-[#fabdb5]/60 p-4">
        <p className="font-semibold">Does anything feel wrong right now?</p>
        <p className="mt-1">I&apos;m an AI, so I can&apos;t tell you if a symptom is okay. If something feels off, check the warning signs first.</p>
        <Link
          to="/normal"
          onClick={onLeave}
          className="mt-3 block rounded-xl bg-[#234451] px-4 py-3 text-center font-semibold text-white"
        >
          Yes, check the warning signs
        </Link>
        {m.ask && (
          <button
            type="button"
            disabled={busy}
            onClick={onNotNow}
            className="mt-2 w-full rounded-xl border border-[#234451]/40 bg-white px-4 py-3 text-sm font-medium"
          >
            No, help me with questions for later
          </button>
        )}
      </div>
    );
  return (
    <div className="w-fit max-w-[90%] rounded-2xl border border-[#234451]/15 bg-white px-4 py-2.5">
      <p className="whitespace-pre-wrap break-words">{m.text || m.problem}</p>
      {m.problem && (
        <Link to="/normal" onClick={onLeave} className="mt-2 block text-sm font-semibold underline">
          The warning sign check still works
        </Link>
      )}
    </div>
  );
}
