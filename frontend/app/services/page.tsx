import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import ServicesExplorer from "@/components/ServicesExplorer";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Home nursing, elder care, dressing care, physiotherapy, doctor visits and more, 23 doorstep care services across Chennai.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:py-20">
          <Reveal>
            <div>
              <p className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.24em] text-ink/60">
                <span className="h-2 w-2 rounded-full bg-healing" aria-hidden="true" />
                Care, brought to your door
              </p>
              <h1 className="mt-5 max-w-xl font-serif text-5xl font-medium leading-[1.02] tracking-tight text-ink sm:text-6xl">
                The right support changes <em className="italic text-healing">everything.</em>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-8 text-body">
                From one-time doctor visits to ongoing nursing, find the kind of care that fits
                your family. Move your cursor, the photographs follow. Every service below is one
                phone call away.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={site.phone1Href}
                  className="btn-3d btn-primary"
                >
                  Talk with a care coordinator
                </a>
                <a
                  href={site.phone2Href}
                  className="btn-3d btn-light"
                >
                  Call {site.phone2Display}
                </a>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SceneFrame
              photos={[
                "/services/icu-care-at-home.jpg",
                "/services/lab-test-at-home.jpg",
                "/services/ambulance.jpg",
              ]}
              fallbackAlt="Home care professional supporting a patient"
              className="h-[320px] rounded-[1.7rem] border border-line bg-cream/60 shadow-card sm:h-[440px]"
            />
            <p className="mt-3 text-center font-serif text-base italic text-ink/60">
              Real visits, real homes, across Chennai.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
                02. Explore care
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium leading-tight tracking-tight text-ink sm:text-5xl">
                Services designed around real life.
              </h2>
              <p className="mt-4 leading-7 text-body">
                Not sure where to start? Tell us what’s happening and we’ll help you find a
                suitable next step.
              </p>
            </div>
          </Reveal>
          <div className="mt-10">
            <ServicesExplorer />
          </div>
        </div>
      </section>
    </>
  );
}
