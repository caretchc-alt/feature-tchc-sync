import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import CallbackForm from "@/components/forms/CallbackForm";
import CareJourney from "@/components/home/CareJourney";
import Hero from "@/components/home/Hero";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

const benefits = [
  [
    "01",
    "Skilled, attentive care",
    "Experienced nursing professionals who bring thoughtful clinical support into your home.",
  ],
  [
    "02",
    "Care shaped around you",
    "A plan built around your family’s needs, routines, comfort, and recovery goals.",
  ],
  [
    "03",
    "Peace of mind for family",
    "Clear communication and dependable support help your loved ones feel cared for.",
  ],
] as const;

const steps = [
  {
    title: "Tell us what you need",
    desc: "Share a little about the care and support your family is looking for.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.25a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z" />
      </svg>
    ),
  },
  {
    title: "Speak with our team",
    desc: "We’ll understand your situation and answer your questions.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
  },
  {
    title: "Plan your care at home",
    desc: "Together, we’ll arrange the next steps around your family.",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 22V12h6v10" />
      </svg>
    ),
  },
] as const;

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Why families choose TCHC, flat divided rows (no nested cards) */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="Why families choose TCHC"
              title="Reliable care, delivered with kindness"
              lead="Getting support should feel reassuring. Our team makes professional home care personal, clear, and easy to arrange."
            />
          </Reveal>
          <div className="mt-10 divide-y divide-line border-y border-line">
            {benefits.map(([num, title, detail], i) => (
              <Reveal key={num} delay={i * 90}>
                <article className="grid gap-3 py-7 sm:grid-cols-[4rem_1fr_1.4fr] sm:items-baseline sm:gap-6">
                  <span className="font-serif text-2xl text-brand">{num}</span>
                  <h3 className="font-serif text-2xl font-medium text-ink">{title}</h3>
                  <p className="leading-7 text-body">{detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services preview */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <Reveal>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <SectionHeading eyebrow="Our services" title="Support for every stage of care" />
              <Link href="/services" className="btn-3d btn-brand btn-sm shrink-0">
                Explore all services
              </Link>
            </div>
          </Reveal>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 9).map((s, i) => (
              <Reveal key={s.slug} delay={(i % 3) * 90}>
                <ServiceCard service={s} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Split: familiar place + steps */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-20">
          <Reveal>
            <div className="rounded-3xl bg-cream p-8 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                A familiar place to heal
              </p>
              <h2 className="mt-4 font-serif text-3xl font-medium leading-tight text-ink sm:text-4xl">
                Professional support. The comfort of home.
              </h2>
              <p className="mt-4 leading-7 text-body">
                Whether your family needs ongoing nursing, help after a hospital stay, or support
                with daily routines, we’ll listen first and help you find a suitable care plan.
              </p>
              <Link
                href="/about"
                className="btn-3d btn-brand mt-6"
              >
                Get to know our team
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Simple to get started
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium text-ink sm:text-4xl">
              A clear path to care
            </h2>
            <div className="mt-8 space-y-6">
              {steps.map((step, i) => (
                <div key={step.title} className="flex gap-4">
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-healing-soft text-healing">
                    {step.icon}
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-body">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CareJourney />

      {/* Testimonial teaser, brand statement only (no invented reviews) */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
              In their own words
            </p>
            <blockquote className="mt-4 font-serif text-3xl font-medium leading-snug text-ink sm:text-4xl">
              “Care should respect the person, not just treat the condition.”
            </blockquote>
            <p className="mt-5 max-w-xl leading-7 text-body">
              We’re collecting feedback from families and will publish their stories here only with
              their permission. We don’t use invented reviews.
            </p>
            <Link
              href="/testimonial"
              className="btn-3d btn-light mt-6"
            >
              Read stories
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <div className="grain relative overflow-hidden rounded-[1.6rem] border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/services/elder.jpg"
                alt="Caregiver nurse with a senior patient"
                className="photo-warm h-[360px] w-full object-cover sm:h-[440px]"
                loading="lazy"
              />
              <p className="absolute bottom-4 left-4 rounded-lg bg-navy/85 px-4 py-2.5 text-sm font-medium text-white backdrop-blur">
                Elder care at home in Chennai
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/tchc-mark.png"
                alt=""
                className="absolute right-4 top-4 h-12 w-12 object-contain drop-shadow-md"
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-400">
              Photograph illustrates elder care at home.
            </p>
          </Reveal>
        </div>
      </section>

      {/* CTA panel */}
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1fr] lg:py-20">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9AD6BB]">
              We are awake
            </p>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight sm:text-5xl">
              Need care tonight?
            </h2>
            <p className="mt-4 max-w-md leading-7 text-pale/85">
              Doctor visits available 24 hours. Call now, or leave your number and we will call
              you back.
            </p>
            <div className="mt-8 space-y-3">
              <a href={site.phone1Href} className="block font-serif text-3xl font-medium text-white transition-colors hover:text-[#9AD6BB] sm:text-4xl">
                {site.phone1Display}
              </a>
              <a href={site.phone2Href} className="block font-serif text-3xl font-medium text-white transition-colors hover:text-[#9AD6BB] sm:text-4xl">
                {site.phone2Display}
              </a>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8">
              <h3 className="font-serif text-2xl font-medium">Request a call back</h3>
              <p className="mt-2 text-sm leading-6 text-pale/80">
                Tell us your name and number, our care team will call you in 30 minutes, 24/7.
              </p>
              <div className="mt-6">
                <CallbackForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
