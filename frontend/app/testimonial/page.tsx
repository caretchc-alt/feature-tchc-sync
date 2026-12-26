import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Testimonials",
  description:
    "Family stories from The Complete Health Care, shared only with permission. We don't invent reviews.",
};

const polaroids = [
  { image: "/services/nursing.jpg", alt: "Nurse visiting senior patients", caption: "Home nursing", rotate: "-2deg" },
  { image: "/services/elder.jpg", alt: "Caregiver nurse with a senior patient", caption: "Elder care", rotate: "1.5deg" },
  { image: "/services/physio.jpg", alt: "Physiotherapist helping a patient with exercises", caption: "Physiotherapy at home", rotate: "-1deg" },
  { image: "/services/dressing.jpg", alt: "Healthcare professional applying a bandage to a patient's arm", caption: "Dressing care", rotate: "2deg" },
  { image: "/services/elderHome.jpg", alt: "Happy senior patient with a friendly nurse at home", caption: "Elder home care", rotate: "-1.5deg" },
  { image: "/services/patient.jpg", alt: "Nurse providing nursing home care to a patient", caption: "Patient home care", rotate: "1deg" },
  { image: "/services/doctor-visit-at-home.jpg", alt: "Daughter accompanying her senior mother to the doctor", caption: "Doctor home visit", rotate: "-2deg" },
  { image: "/services/bedridden.jpg", alt: "Caregiver helping a senior in an assisted living facility", caption: "Bedside care", rotate: "1.5deg" },
] as const;

export default function TestimonialPage() {
  return (
    <>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1fr] lg:py-24">
          <Reveal>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9AD6BB]">
                Family stories
              </p>
              <h1 className="mt-5 font-serif text-5xl font-medium leading-[1.04] sm:text-6xl">
                Care is remembered in the little things.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-pale/85">
                A familiar voice. A patient answer. Help that arrives when it matters. Every
                family’s experience is different, and every story deserves to be shared with
                permission.
              </p>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent("Feedback for TCHC")}`}
                className="btn-3d btn-primary mt-8"
              >
                Share your experience
              </a>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SceneFrame
              photos={[
                "/services/general-check-up-at-home.jpg",
                "/services/patient.jpg",
                "/services/elderHome.jpg",
              ]}
              fallbackAlt="Caregiver nurse caring for a senior patient"
              className="h-[320px] rounded-[1.7rem] border border-white/15 bg-navy sm:h-[420px]"
            />
          </Reveal>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                In their own words
              </p>
              <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
                Real voices. Shared with care.
              </h2>
              <p className="mt-5 leading-7 text-body">
                We’re collecting feedback from families and will publish their stories here only
                with their permission. We don’t use invented reviews. The photographs below
                illustrate our care services, tap through them and see the kind of care we bring
                home.
              </p>
            </div>
          </Reveal>

          {/* Polaroid wall, photos only, no invented quotes */}
          <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {polaroids.map((p, i) => (
              <Reveal key={p.image} delay={(i % 4) * 80}>
                <figure
                  className="group rounded-md bg-white p-3 pb-4 shadow-card transition-transform duration-500 hover:rotate-0"
                  style={{ transform: `rotate(${p.rotate})` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.alt}
                    loading="lazy"
                    className="photo-warm aspect-[4/3] w-full rounded-sm object-cover"
                  />
                  <figcaption className="mt-3 text-center font-serif text-sm italic text-ink">
                    {p.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-lg leading-7 text-body">
            Looking for care for someone close to you?
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/contact"
              aria-label="Start a conversation"
              title="Start a conversation"
              className="btn-3d btn-brand btn-icon-3d"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
            </Link>
            <a
              href={site.phone1Href}
              className="btn-3d btn-primary"
            >
              Call {site.phone1Display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
