"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import SceneFrame from "@/components/three/SceneFrame";

const stops = [
  {
    title: "Hospital",
    line: "Care begins with your doctor’s plan at discharge.",
  },
  {
    title: "Home",
    line: "Nursing and daily support continue in familiar surroundings.",
  },
  {
    title: "Recovery",
    line: "Steady progress, at your pace, with family close by.",
  },
] as const;

export default function CareJourney() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0.08);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = 0.5;
      setStage(1);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const next = self.progress < 0.34 ? 0 : self.progress < 0.67 ? 1 : 2;
          setStage((prev) => (prev === next ? prev : next));
        },
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="bg-cream">
      <div ref={wrapRef} className="journey-tail relative">
        <div className="sticky top-0 flex min-h-screen flex-col px-5 py-14 sm:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
              03. The care journey
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl">
              From hospital to home, <em className="italic text-healing">gently.</em>
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-body">
              Scroll to walk the path with us, three familiar stops, one continuous plan of care.
            </p>
          </div>

          <div className="mx-auto mt-6 w-full max-w-7xl flex-1">
            <SceneFrame
              journey
              photos={["/services/nursing.jpg"]}
              progressRef={progressRef}
              fallbackAlt="Nurse providing care at home in Chennai"
              className="h-[340px] rounded-[1.7rem] border border-line bg-white shadow-card sm:h-[440px] lg:h-[520px]"
            />
          </div>

          <div className="mx-auto mt-6 grid w-full max-w-7xl gap-3 sm:grid-cols-3">
            {stops.map((s, i) => (
              <div
                key={s.title}
                className={`rounded-xl border px-5 py-4 transition-all duration-500 ${
                  stage === i
                    ? "border-healing/50 bg-white shadow-card"
                    : "border-line bg-white/60 opacity-70"
                }`}
              >
                <p className="flex items-center gap-2 font-serif text-lg font-medium text-ink">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white ${
                      stage === i ? "bg-healing" : "bg-slate-400"
                    }`}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  {s.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-body">{s.line}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
