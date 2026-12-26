import Link from "next/link";
import EnquiryCard from "@/components/forms/EnquiryCard";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import SceneFrame from "@/components/three/SceneFrame";
import { annaNagarAreas, getRelated, services, type Service } from "@/lib/services";
import { site } from "@/lib/site";

const variantHeading: Record<Service["variant"], string> = {
  standard: "Thoughtful support, delivered in familiar surroundings.",
  elder: "Care with a clear purpose.",
  clinical: "Support that meets the moment.",
};

const variantIncludedHeading: Record<Service["variant"], string> = {
  standard: "What care can include",
  elder: "Included support",
  clinical: "Care details",
};

const heroBg: Record<Service["variant"], string> = {
  standard: "bg-pale",
  elder: "bg-cream",
  clinical: "bg-white",
};

const whoFor: Record<Service["variant"], string> = {
  standard:
    "Families who need skilled, hands-on support at home, planned together with your doctor’s instructions and your loved one’s routines.",
  elder:
    "Older adults who want to live safely and comfortably in familiar surroundings, with family close by and help ready when it is needed.",
  clinical:
    "Patients who need specialist nursing at home, coordinated carefully with their doctor’s care plan and followed by clear family updates.",
};

const expectSteps = [
  ["We listen first", "A short call to understand your situation, your doctor’s instructions, and what would help most."],
  ["A plan, together", "We agree the care approach with your family before the first visit begins."],
  ["Care at home", "Your nurse or caregiver visits as planned, with clear updates for the family throughout."],
] as const;

const carePlanRows = [
  ["Morning & personal care", "Washing, dressing, and getting ready for the day, at their pace."],
  ["Mobility & safety", "Support with walking, transfers, and keeping the home safe and uncluttered."],
  ["Meals & hydration", "Help with meals and fluids, prepared the way your family prefers."],
  ["Companionship", "Conversation, company, and reassurance, care that feels human."],
] as const;

const safetyChecklist = [
  "Follow your doctor’s written instructions for this care.",
  "Keep emergency numbers and prescriptions to hand.",
  "Wash hands thoroughly before and after care.",
  "Keep the care area clean, comfortable, and well-lit.",
  "Tell our team promptly about any change, fever, pain, swelling, or breathing difficulty.",
] as const;

function faqs(service: Service) {
  return [
    {
      q: `How do I book ${service.name.toLowerCase()}?`,
      a: `Call ${site.phone1Display} any time, day or night, or send the enquiry form on this page. We will discuss your situation first and agree on the right approach together.`,
    },
    {
      q: "Will the nurse explain the care to our family?",
      a: "Yes. We walk your family through the care plan before visits begin and keep you updated as care continues, so everyone feels confident.",
    },
    {
      q: "Can care continue after a hospital stay?",
      a: "Yes, many families begin support at home straight after discharge. We plan the visits around your doctor’s instructions and your loved one’s recovery.",
    },
    {
      q: "What should we keep ready for the visit?",
      a: "Your doctor’s prescriptions and care instructions, plus a clean, comfortable space for care. A short note in the enquiry form helps us prepare.",
    },
  ];
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mt-0.5 h-5 w-5 shrink-0 text-healing"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function ServiceDetail({
  service,
  location,
}: {
  service: Service;
  /** e.g. "Anna Nagar, Chennai" for SEO landings */
  location?: string;
}) {
  const areaName = location?.replace(", Chennai", "");
  const bookHref = `/appointment?service=${encodeURIComponent(service.name)}${
    areaName ? `&area=${encodeURIComponent(areaName)}` : ""
  }`;
  const related = getRelated(service, 3);
  const isSeo = Boolean(location);
  const heroPhotos = [service.image];

  return (
    <>
      {/* Hero */}
      <section className={heroBg[service.variant]}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-16">
          <Reveal>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                {service.category}, Chennai
              </p>
              <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.05] text-ink sm:text-6xl">
                {service.title}
                {location && <span className="text-healing"> in {location}</span>}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-body">{service.description}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={bookHref}
                  className="btn-3d btn-primary"
                >
                  Plan a visit
                </Link>
                <a
                  href={site.phone1Href}
                  className="btn-3d btn-light btn-sm"
                >
                  {site.phone1Display}
                </a>
                <a
                  href={site.phone2Href}
                  className="btn-3d btn-light btn-sm"
                >
                  {site.phone2Display}
                </a>
              </div>
              {isSeo && (
                <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-healing shadow-card">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Serving Anna Nagar, Arumbakkam, Koyambedu &amp; Vadapalani
                </p>
              )}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SceneFrame
              photos={heroPhotos}
              fallbackAlt={service.alt}
              className="h-[360px] rounded-[1.7rem] border border-line bg-cream/60 shadow-card sm:h-[460px]"
            />
            <p className="mt-3 text-center font-serif text-base italic text-ink/60">
              Real visits, real homes, move your cursor and the photographs follow.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Body + sticky enquiry */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:py-20">
          <div className="min-w-0">
            <Reveal>
              <SectionHeading eyebrow="Overview" title={variantHeading[service.variant]} />
              <p className="mt-5 max-w-2xl leading-7 text-body">{service.description}</p>
            </Reveal>

            <Reveal delay={60}>
              <h2 className="mt-12 font-serif text-3xl font-medium text-ink">
                {variantIncludedHeading[service.variant]}
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                {service.features.map((feature, index) => (
                  <li
                    key={feature}
                    className="rounded-2xl border border-line bg-white p-5 shadow-card"
                  >
                    <span className="font-serif text-lg font-medium text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-2 block text-sm font-semibold leading-6 text-ink">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={40}>
              <h2 className="mt-12 font-serif text-3xl font-medium text-ink">Who is this for?</h2>
              <p className="mt-4 max-w-2xl leading-7 text-body">{whoFor[service.variant]}</p>
            </Reveal>

            <Reveal delay={40}>
              <h2 className="mt-12 font-serif text-3xl font-medium text-ink">What to expect</h2>
              <ol className="mt-6 space-y-5">
                {expectSteps.map(([title, desc], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-healing font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-ink">{title}</h3>
                      <p className="mt-1 max-w-xl text-sm leading-6 text-body">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            {service.variant === "elder" && (
              <Reveal delay={40}>
                <h2 className="mt-12 font-serif text-3xl font-medium text-ink">
                  A care plan we build together
                </h2>
                <p className="mt-4 max-w-2xl leading-7 text-body">
                  Every home is different. We will discuss these everyday needs with your family
                  and shape the plan around your loved one’s routines.
                </p>
                <div className="mt-6 overflow-hidden rounded-2xl border border-line">
                  {carePlanRows.map(([area, note], i) => (
                    <div
                      key={area}
                      className={`grid gap-1 px-5 py-4 sm:grid-cols-[1fr_1.6fr] sm:gap-6 ${
                        i % 2 === 0 ? "bg-cream/70" : "bg-white"
                      } ${i > 0 ? "border-t border-line" : ""}`}
                    >
                      <p className="font-semibold text-ink">{area}</p>
                      <p className="text-sm leading-6 text-body">{note}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {service.variant === "clinical" && (
              <>
                <Reveal delay={40}>
                  <h2 className="mt-12 font-serif text-3xl font-medium text-ink">
                    Safety checklist
                  </h2>
                  <ul className="mt-5 space-y-3">
                    {safetyChecklist.map((item) => (
                      <li key={item} className="flex gap-3 leading-7 text-body">
                        <CheckIcon />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal delay={40}>
                  <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-5">
                    <p className="font-bold text-[#9B2226]">When to call a doctor urgently</p>
                    <p className="mt-2 leading-7 text-[#7F1D1D]">
                      Seek urgent medical help right away if breathing becomes difficult,
                      bleeding does not stop, fever rises suddenly, pain worsens sharply, or your
                      loved one seems acutely unwell. In an emergency, call 108 or your hospital
                      first, then call us at {site.phone1Display} and we will help coordinate
                      the next step.
                    </p>
                  </div>
                </Reveal>
              </>
            )}

            {isSeo && (
              <Reveal delay={40}>
                <div className="mt-12 rounded-2xl bg-cream px-6 py-7">
                  <p className="flex items-center gap-2 font-serif text-2xl font-medium text-ink">
                    <svg viewBox="0 0 24 24" className="h-6 w-6 text-healing" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    Serving {areaName} &amp; nearby
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {annaNagarAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-healing shadow-card"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 leading-7 text-body">
                    {service.name} at home in {areaName}, Chennai, planned with your family and
                    your doctor’s instructions.
                  </p>
                  <Link
                    href={bookHref}
                    className="btn-3d btn-primary mt-5"
                  >
                    Book in {areaName}
                  </Link>
                </div>
              </Reveal>
            )}

            <Reveal delay={40}>
              <h2 className="mt-14 font-serif text-3xl font-medium text-ink">
                Questions families ask
              </h2>
              <div className="mt-6 divide-y divide-line border-y border-line">
                {faqs(service).map((item) => (
                  <details key={item.q} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pale text-brand transition-transform duration-300 group-open:rotate-45">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </summary>
                    <p className="mt-3 max-w-2xl leading-7 text-body">{item.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>

          <aside className="lg:sticky lg:top-32 lg:self-start">
            <Reveal delay={100}>
              <EnquiryCard service={service} />
            </Reveal>
          </aside>
        </div>
      </section>

      {/* Related */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <Reveal>
            <SectionHeading eyebrow="Related care" title="Families also consider" />
          </Reveal>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s, i) => (
              <Reveal key={s.slug} delay={i * 90}>
                <ServiceCard service={s} index={services.findIndex((x) => x.slug === s.slug)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
