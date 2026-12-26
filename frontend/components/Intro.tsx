"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

const FLAG = "tchc-intro-seen";

/** Six TCHC thoughts in the launch film, shown one by one full screen. */
const thoughts = [
  {
    title: "Care that comes home.",
    support: "A familiar face. A calmer home. A team that listens carefully and shows up with skill.",
  },
  {
    title: "Care should respect the person, not just treat the condition.",
    support: "That belief shapes every visit we make, every day.",
  },
  {
    title: "Reliable care, delivered with kindness.",
    support: "Professional home care that feels personal, clear, and easy to arrange.",
  },
  {
    title: "Professional support. The comfort of home.",
    support: "Skilled nursing and doctor visits in the place your loved ones feel safest.",
  },
  {
    title: "We are awake, so you can rest.",
    support: "Doctor visits and home nursing are available 24 hours, every day.",
  },
  {
    title: "Care starts with a conversation.",
    support: "Tell us what your family needs. We will listen first, then help you plan together.",
  },
] as const;

const BRAND_MS = 1800;
const THOUGHT_MS = 1050;
const TAGLINE_MS = 1900;
const TOTAL_MS = BRAND_MS + thoughts.length * THOUGHT_MS + TAGLINE_MS; // 10 seconds total

type Phase = "brand" | "thoughts" | "tagline";

const particles = [
  { left: "12%", top: "24%", size: 8, delay: "0s", cls: "bg-healing/70" },
  { left: "22%", top: "68%", size: 6, delay: "0.9s", cls: "bg-brand/60" },
  { left: "82%", top: "20%", size: 7, delay: "1.6s", cls: "bg-brand/50" },
  { left: "76%", top: "72%", size: 9, delay: "0.5s", cls: "bg-healing/60" },
  { left: "50%", top: "12%", size: 5, delay: "2.1s", cls: "bg-healing/50" },
  { left: "88%", top: "48%", size: 6, delay: "1.2s", cls: "bg-brand/40" },
] as const;

/** Animated heartbeat line used between the caring thoughts. */
function HeartbeatLine({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M2 12 H58 L70 3 L84 21 L96 12 H198"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="heartbeat-draw"
      />
    </svg>
  );
}

/** Small original logo lockup for the thought screens. */
function MiniLockup() {
  return (
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/tchc-mark.png"
        alt=""
        className="h-12 w-12 shrink-0 object-contain drop-shadow-md"
      />
      <span className="leading-tight">
        <span className="block font-serif text-lg font-medium text-white">The Complete</span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.32em] text-[#9AD6BB]">
          Health Care
        </span>
      </span>
    </div>
  );
}

/**
 * Full screen launch film at a calm pace. The original TCHC logo
 * (transparent mark and wordmark) animates in on white, then six
 * caring TCHC thoughts appear one by one on navy, then the tagline.
 * Skippable at any moment, shown once per tab session. Reduced
 * motion visitors get a short brand card instead.
 */
export default function Intro() {
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState<Phase>("brand");
  const [thoughtIdx, setThoughtIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setExiting(true);
    try {
      sessionStorage.setItem(FLAG, "1");
    } catch {
      /* private mode, ignore */
    }
    window.setTimeout(() => setShow(false), 750);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(FLAG) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    setShow(true);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const at = (ms: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, ms));
    };

    if (reduced) {
      at(900, finish);
      return () => {
        timers.current.forEach(clearTimeout);
        root.style.overflow = prevOverflow;
      };
    }

    const started = Date.now();
    const tick = window.setInterval(() => {
      setProgress(Math.min(100, ((Date.now() - started) / TOTAL_MS) * 100));
    }, 100);
    timers.current.push(tick as unknown as number);

    at(BRAND_MS, () => setPhase("thoughts"));
    thoughts.forEach((_, i) => {
      at(BRAND_MS + i * THOUGHT_MS, () => setThoughtIdx(i));
    });
    at(BRAND_MS + thoughts.length * THOUGHT_MS, () => setPhase("tagline"));
    at(TOTAL_MS, finish);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      timers.current.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  if (!show) return null;

  const thought = thoughts[thoughtIdx];

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden bg-navy text-white transition-opacity duration-700 ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="dialog"
      aria-label="The Complete Health Care introduction"
      onClick={() => {
        if (phase !== "brand") finish();
      }}
    >
      <div className="absolute inset-x-0 top-0 z-20 h-1 bg-black/15">
        <div
          className="h-full bg-healing transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {phase === "brand" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-white px-6 text-center text-ink">
          <span
            aria-hidden="true"
            className="blob-pulse absolute -left-24 -top-24 h-80 w-80 rounded-full bg-healing/15 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="blob-pulse absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-brand/15 blur-3xl"
            style={{ animationDelay: "1.2s" }}
          />
          <span
            aria-hidden="true"
            className="drift-up absolute left-[16%] top-[20%] text-healing/70"
            style={{ animationDelay: "0.4s" }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="drift-up absolute right-[16%] top-[30%] text-brand/60"
            style={{ animationDelay: "1.5s" }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          {particles.map((d, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`drift-up absolute rounded-full ${d.cls}`}
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animationDelay: d.delay,
              }}
            />
          ))}
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative flex h-40 w-40 items-center justify-center sm:h-52 sm:w-52">
              <span
                className="logo-ring absolute inset-0 rounded-full border-[3px] border-healing/50"
                aria-hidden="true"
              />
              <span
                className="logo-ring absolute inset-0 rounded-full border-[3px] border-brand/40"
                style={{ animationDelay: "0.7s" }}
                aria-hidden="true"
              />
              <span
                className="logo-ring absolute inset-0 rounded-full border-[3px] border-healing/40"
                style={{ animationDelay: "1.4s" }}
                aria-hidden="true"
              />
              <div className="logo-pop relative drop-shadow-xl">
                <div className="float-slow relative overflow-hidden rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/tchc-mark.png"
                    alt="The Complete Health Care logo"
                    className="relative h-36 w-36 object-contain sm:h-48 sm:w-48"
                  />
                  <span
                    aria-hidden="true"
                    className="shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                </div>
              </div>
            </div>
            <div className="rise-in mt-9" style={{ animationDelay: "350ms" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/tchc-wordmark.png"
                alt="The Complete Health Care"
                className="h-auto w-80 sm:w-[26rem]"
              />
            </div>
            <span
              aria-hidden="true"
              className="grow-line mt-6 block h-[3px] w-40 origin-center rounded-full bg-gradient-to-r from-brand via-healing to-healing"
              style={{ animationDelay: "600ms" }}
            />
            <HeartbeatLine className="mt-5 h-6 w-44 text-healing" />
            <p
              className="rise-in mt-7 text-xs font-bold uppercase tracking-[0.3em] text-healing"
              style={{ animationDelay: "750ms" }}
            >
              Chennai home healthcare. Available 24 hours.
            </p>
            <p
              className="rise-in mt-4 max-w-lg text-sm leading-6 text-ink/60"
              style={{ animationDelay: "950ms" }}
            >
              Doctor visits. Home nursing. Elder care. Physiotherapy. Recovery support.
            </p>
          </div>
        </div>
      )}

      {phase === "thoughts" && (
        <div className="absolute inset-0 overflow-hidden">
          <span
            aria-hidden="true"
            className="blob-pulse absolute -left-32 -top-32 h-96 w-96 rounded-full bg-healing/20 blur-3xl"
          />
          <span
            aria-hidden="true"
            className="blob-pulse absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-3xl"
            style={{ animationDelay: "1.4s" }}
          />
          {particles.map((d, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`drift-up absolute rounded-full ${d.cls}`}
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animationDelay: d.delay,
              }}
            />
          ))}
          <span
            aria-hidden="true"
            className="drift-up absolute left-[14%] top-[30%] text-healing/60"
            style={{ animationDelay: "0.7s" }}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className="drift-up absolute right-[14%] top-[58%] text-[#9AD6BB]/60"
            style={{ animationDelay: "1.8s" }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <div className="float-slow absolute left-5 top-7 sm:left-10">
            <MiniLockup />
          </div>
          <p className="absolute right-5 top-9 text-xs font-bold tracking-[0.3em] text-pale/60 sm:right-10">
            {String(thoughtIdx + 1).padStart(2, "0")} / {String(thoughts.length).padStart(2, "0")}
          </p>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <div key={thoughtIdx} className="flex flex-col items-center">
              <p className="rise-in flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-[#9AD6BB]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-healing" aria-hidden="true" />
                The Complete Health Care
              </p>
              <p
                className="rise-in mt-6 max-w-3xl font-serif text-4xl font-medium leading-[1.08] sm:text-6xl"
                style={{ animationDelay: "100ms" }}
              >
                {thought.title}
              </p>
              <div className="rise-in" style={{ animationDelay: "200ms" }}>
                <HeartbeatLine className="mt-8 h-6 w-48 text-healing" />
              </div>
              <p
                className="rise-in mt-7 max-w-xl text-base leading-7 text-pale/85 sm:text-lg sm:leading-8"
                style={{ animationDelay: "300ms" }}
              >
                {thought.support}
              </p>
            </div>
          </div>
          <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden="true">
            {thoughts.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === thoughtIdx ? "w-8 bg-healing" : "w-3 bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {phase === "tagline" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
            <span
              className="logo-ring absolute inset-0 rounded-full border-[3px] border-healing/50"
              aria-hidden="true"
            />
            <span
              className="logo-ring absolute inset-0 rounded-full border-[3px] border-brand/40"
              style={{ animationDelay: "0.8s" }}
              aria-hidden="true"
            />
            <div className="logo-pop">
              <div className="float-slow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/tchc-mark.png"
                  alt="The Complete Health Care logo"
                  className="h-28 w-28 object-contain drop-shadow-xl sm:h-32 sm:w-32"
                />
              </div>
            </div>
          </div>
          <p
            className="rise-in mt-8 max-w-3xl font-serif text-4xl font-medium leading-tight sm:text-6xl"
            style={{ animationDelay: "200ms" }}
          >
            Better care begins <span className="italic text-[#9AD6BB]">at home.</span>
          </p>
          <HeartbeatLine className="mt-7 h-6 w-48 text-[#9AD6BB]" />
          <p
            className="rise-in mt-6 text-sm font-semibold leading-7 tracking-wide text-pale/90 sm:text-base"
            style={{ animationDelay: "450ms" }}
          >
            {site.phone1Display}. {site.phone2Display}. {site.domain}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className={`btn-3d btn-sm absolute bottom-6 right-6 z-30 sm:bottom-8 sm:right-8 ${
          phase === "brand" ? "btn-light" : "btn-ghost"
        }`}
      >
        Skip intro
      </button>
    </div>
  );
}
