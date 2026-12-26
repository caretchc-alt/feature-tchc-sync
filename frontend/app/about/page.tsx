import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The Complete Health Care brings 24/7 doctor visits and skilled nursing home across Chennai, personal, calm, and family-first.",
};

const values = [
  ["Listen first", "We learn about each person’s routines, concerns, and goals before planning support."],
  ["Bring expertise home", "Skilled care belongs wherever people feel safe, supported, and at ease."],
  ["Keep families close", "Clear updates help families stay involved and feel confident about care."],
] as const;

const milestones = [
  { year: "2018", label: "Home visits begin", note: "The Complete Health Care starts bringing doctor visits and nursing care to homes across Chennai." },
  { year: "Everyday", label: "Care shaped around families", note: "Plans built around routines, comfort, and recovery goals, never one-size-fits-all." },
  { year: "Today", label: "24/7 doorstep care", note: "Doctor visits and skilled nursing, day and night, with clear updates for families." },
] as const;

const team = [
  {
    role: "Home Nursing Team",
    photo: "/services/nursing.jpg",
    alt: "Nurse visiting senior patients",
    caption: "Nurse-led home visits, Chennai",
    note: "Skilled nursing for daily care, recovery, and post-hospital support at home.",
  },
  {
    role: "Doctor Home Visits",
    photo: "/services/doctor-visit-at-home.jpg",
    alt: "Family accompanying a senior mother to the doctor",
    caption: "Doctor visits at home, 24/7",
    note: "Assessments and guidance at your doorstep, coordinated around your family’s needs.",
  },
  {
    role: "Elder & Companion Care",
    photo: "/services/elder.jpg",
    alt: "Caregiver nurse with a senior patient",
    caption: "Elder care at home, Chennai",
    note: "Daily living help, mobility support, and companionship in familiar surroundings.",
  },
] as const;

const comparison: Array<[string, string, string]> = [
  ["Setting", "Hospital ward", "Your own home"],
  ["Familiar faces", "Rotating staff", "A consistent care team"],
  ["Family presence", "During visiting hours", "Close by, involved in updates"],
  ["Daily rhythm", "Hospital schedule", "Your family’s routine"],
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:py-24">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand">
              A little about us
            </p>
            <h1 className="mt-5 max-w-xl font-serif text-5xl font-medium leading-[1.06] tracking-tight text-ink sm:text-6xl">
              Care that comes home.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-body">
              A familiar face. A calmer home. A team that listens carefully and shows up with
              skill.
            </p>
            <Link
              href="/contact"
              className="btn-3d btn-primary mt-8"
            >
              Meet your care team
            </Link>
          </Reveal>
          <Reveal delay={120}>
            <SceneFrame
              photos={[
                "/services/supportive-care.jpg",
                "/services/patient.jpg",
                "/services/general-check-up-at-home.jpg",
              ]}
              fallbackAlt="Nurse visiting senior patients"
              className="h-[350px] rounded-[1.7rem] border border-line bg-cream/60 shadow-card sm:h-[470px]"
            />
            <p className="mt-3 text-center font-serif text-base italic text-ink/60">
              Care that comes home, move your cursor and the photographs follow.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Our story / beliefs */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.7fr_1.3fr] lg:py-24">
          <Reveal>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                Our story
              </p>
              <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-ink">
                Health care should feel human.
              </h2>
              <p className="mt-4 max-w-sm leading-7 text-body">
                Care should respect the person, not just treat the condition. That belief shapes
                every visit we make.
              </p>
            </div>
          </Reveal>
          <div className="divide-y divide-line border-y border-line">
            {values.map(([title, detail], i) => (
              <Reveal key={title} delay={i * 90}>
                <article className="grid gap-2 py-6 sm:grid-cols-[3.5rem_1fr_1.6fr] sm:items-baseline sm:gap-5">
                  <span className="font-serif text-xl text-brand">0{i + 1}</span>
                  <h3 className="font-serif text-2xl font-medium text-ink">{title}</h3>
                  <p className="leading-7 text-body">{detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Team, real photos, role-based (no invented staff bios) */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Our team</p>
            <h2 className="mt-3 max-w-xl font-serif text-4xl font-medium leading-tight text-ink">
              The people who visit.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-body">
              Our nurses, doctors, and companions work across Chennai, in homes like yours. Ask
              our coordinator who will visit, and we will introduce them before the first call.
              Photographs on this page illustrate our services.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {team.map((member, i) => (
              <Reveal key={member.role} delay={i * 90}>
                <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.photo}
                    alt={member.alt}
                    loading="lazy"
                    className="photo-warm h-56 w-full object-cover"
                  />
                  <div className="p-5">
                    <h3 className="font-serif text-xl font-medium text-ink">{member.role}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-healing">
                      {member.caption}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-body">{member.note}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why home care, comparison table */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Why home care
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-4xl font-medium leading-tight text-ink">
              Hospital or home? Both have a place.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-body">
              Hospitals are right for acute care. For recovery, ongoing nursing, and daily
              support, many families find home calmer, here is the honest difference.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-navy text-white">
                    <th scope="col" className="px-5 py-4 font-semibold">
                      What matters
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold">
                      In hospital
                    </th>
                    <th scope="col" className="px-5 py-4 font-semibold">
                      At home with TCHC
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map(([label, hospital, home], i) => (
                    <tr key={label} className={i % 2 === 0 ? "bg-white" : "bg-cream/60"}>
                      <th scope="row" className="px-5 py-4 font-semibold text-ink">
                        {label}
                      </th>
                      <td className="px-5 py-4 text-body">{hospital}</td>
                      <td className="px-5 py-4 font-medium text-healing">{home}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Milestones */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Milestones</p>
            <h2 className="mt-3 font-serif text-4xl font-medium text-ink">2018 to today</h2>
          </Reveal>
          <div className="relative mt-12 grid gap-8 md:grid-cols-3">
            <span
              className="absolute left-0 right-0 top-2 hidden h-px bg-healing/40 md:block"
              aria-hidden="true"
            />
            {milestones.map((m, i) => (
              <Reveal key={m.year} delay={i * 120}>
                <div className="relative">
                  <span className="relative z-10 block h-4 w-4 rounded-full border-2 border-healing bg-white" />
                  <p className="mt-4 font-serif text-2xl font-medium text-brand">{m.year}</p>
                  <h3 className="mt-1 font-bold text-ink">{m.label}</h3>
                  <p className="mt-2 max-w-sm leading-7 text-body">{m.note}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl font-serif text-3xl font-medium leading-snug sm:text-4xl">
            Care starts with a conversation. We’re ready when you are.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={site.phone1Href}
              className="btn-3d btn-primary w-fit"
            >
              Call {site.phone1Display}
            </a>
            <a
              href={site.phone2Href}
              className="btn-3d btn-ghost w-fit"
            >
              Call {site.phone2Display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
