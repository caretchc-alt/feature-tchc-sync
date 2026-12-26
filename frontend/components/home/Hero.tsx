import Link from "next/link";
import SceneFrame from "@/components/three/SceneFrame";

const marqueePhotos = [
  { image: "/services/elderHome.jpg", label: "Elder home care" },
  { image: "/services/hospital.jpg", label: "Hospital visit help" },
  { image: "/services/doctor-visit-at-home.jpg", label: "Doctor visits at home" },
  { image: "/services/general-check-up-at-home.jpg", label: "General check-up" },
  { image: "/services/palliative-care.jpg", label: "Palliative care" },
  { image: "/services/supportive-care.jpg", label: "Supportive care" },
  { image: "/services/icu-care-at-home.jpg", label: "ICU care at home" },
  { image: "/services/ecg-service.jpg", label: "ECG service" },
  { image: "/services/lab-test-at-home.jpg", label: "Lab tests at home" },
  { image: "/services/bed-sore-dressing.jpg", label: "Bed sore dressing" },
  { image: "/services/diabetic-wound-dressing.jpg", label: "Diabetic wound dressing" },
  { image: "/services/catheterization.jpg", label: "Catheterization" },
  { image: "/services/nebulization.jpg", label: "Nebulization support" },
  { image: "/services/ambulance.jpg", label: "24/7 ambulance" },
] as const;

const checks = ["Doctor visits", "Skilled nursing", "Care at home"] as const;

export default function Hero() {
  return (
    <section className="overflow-hidden border-b border-line bg-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-14 lg:pt-20">
        <div>
          <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.24em] text-ink/60">
            <span className="h-2 w-2 rounded-full bg-healing" aria-hidden="true" />
            Chennai home healthcare team. Available 24/7
          </p>
          <h1 className="mt-6 font-serif text-[3.4rem] font-medium leading-[0.98] tracking-tight text-ink sm:text-7xl lg:text-[5.6rem]">
            Better care
            <br />
            begins{" "}
            <em className="font-medium italic text-healing">at home.</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-body">
            Doctor visits, skilled nursing, and everyday support, thoughtfully brought to the
            people you love.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/appointment"
              className="btn-3d btn-primary"
            >
              Plan care at home
            </Link>
            <Link
              href="/services"
              className="btn-3d btn-light"
            >
              Explore services
            </Link>
          </div>
          <p className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium text-ink/70">
            {checks.map((c) => (
              <span key={c} className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-healing" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {c}
              </span>
            ))}
          </p>
        </div>

        <div>
          <SceneFrame
            photos={[
              "/services/nursing.jpg",
              "/services/elder.jpg",
              "/services/physio.jpg",
            ]}
            fallbackAlt="Indian nurse checking an older patient at home"
            className="h-[400px] sm:h-[520px]"
          />
          <p className="mt-3 text-center font-serif text-base italic text-ink/60">
            Real visits, real homes. Move your cursor and the photographs follow.
          </p>
        </div>
      </div>

      {/* Photo marquee, the work itself scrolling by */}
      <div className="border-t border-line bg-white/60 py-5" aria-label="Our care, in photographs">
        <div className="animate-marquee flex w-max gap-4 px-4 hover:[animation-play-state:paused]">
          {[...marqueePhotos, ...marqueePhotos].map((p, i) => (
            <figure key={`${p.image}-${i}`} className="relative shrink-0" aria-hidden={i >= marqueePhotos.length}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.image}
                alt={i < marqueePhotos.length ? p.label : ""}
                loading="lazy"
                className="photo-warm h-28 w-44 rounded-lg border border-line object-cover sm:h-32 sm:w-52"
              />
              <figcaption className="absolute bottom-2 left-2 rounded-md bg-navy/80 px-2 py-1 text-[11px] font-semibold text-white">
                {p.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
