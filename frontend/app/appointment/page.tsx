import type { Metadata } from "next";
import Link from "next/link";
import AppointmentForm from "@/components/forms/AppointmentForm";
import Reveal from "@/components/Reveal";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Consultation",
  description:
    "Request a call back from The Complete Health Care, 24/7 doctor visits and skilled nursing at home in Chennai.",
};

export default function AppointmentPage({
  searchParams,
}: {
  searchParams?: { service?: string; area?: string };
}) {
  const initialService = searchParams?.service ?? "";
  const area = searchParams?.area ?? "";

  return (
    <section className="bg-pale">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Let’s plan your visit
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
              A simple first step toward care at home.
            </h1>
            <p className="mt-4 leading-7 text-body">
              Tell us when you’d like to speak and what support you have in mind. Our team will
              help you plan the next step.
              {area && (
                <>
                  {" "}
                  Booking for <strong className="text-ink">{area}</strong>, we serve Anna Nagar,
                  Arumbakkam, Koyambedu, and Vadapalani.
                </>
              )}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-9">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
                    Consultation request
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-ink">Your details</h2>
                </div>
                <span className="shrink-0 rounded-lg bg-healing-soft px-3 py-1 text-xs font-bold text-healing">
                  No commitment
                </span>
              </div>
              <AppointmentForm initialService={initialService} />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="grid gap-6">
              <SceneFrame
                photos={["/services/injection.jpg", "/services/dressing.jpg"]}
                fallbackAlt="Nurse providing calm, attentive care at home"
                className="h-[360px] rounded-[1.7rem] border border-line bg-cream/60 shadow-card lg:h-[430px]"
              />
              <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <p className="text-sm text-slate-500">Prefer to call?</p>
                <a href={site.phone1Href} className="mt-1 block text-xl font-bold text-ink transition-colors hover:text-brand">
                  {site.phone1Display}
                </a>
                <a href={site.phone2Href} className="mt-1 block text-xl font-bold text-ink transition-colors hover:text-brand">
                  {site.phone2Display}
                </a>
                <p className="mt-2 text-sm text-slate-500">Doctor visits available 24 hours</p>
                <Link
                  href="/services"
                  className="btn-3d btn-light btn-sm mt-5"
                >
                  Browse our care services
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-center">
            <span className="text-body">Prefer to talk?</span>
            <a
              href={site.phone1Href}
              className="btn-3d btn-primary"
            >
              Call {site.phone1Display}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
