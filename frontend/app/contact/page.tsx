import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/forms/ContactForm";
import Reveal from "@/components/Reveal";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Talk to The Complete Health Care, 24/7 doctor visits and skilled nursing at home in Chennai. Call, email, or send an enquiry.",
};

const mapEmbed =
  "https://www.google.com/maps?q=" +
  encodeURIComponent("75/6B-1 Mugalivakkam Manapakkam Main Road Chennai 600125") +
  "&output=embed";

const cards = [
  {
    label: "Phone, 24/7",
    lines: [site.phone1Display, site.phone2Display],
    href: site.phone1Href,
  },
  {
    label: "Email",
    lines: [site.email],
    href: site.emailHref,
  },
  {
    label: "Address",
    lines: ["75/6B-1, First Floor, Mugalivakkam,", "Manapakkam Main Road, Chennai 600125"],
  },
  {
    label: "Hours",
    lines: ["Open 24 hours, every day", "Doctor visits available 24/7"],
  },
] as const;

export default function ContactPage() {
  return (
    <section className="bg-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
        <Reveal>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Get in touch</p>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
              A real person is ready to help.
            </h1>
            <p className="mt-4 max-w-xl leading-7 text-body">
              Call anytime for doctor visits and skilled nursing support at home, or leave a few
              details and our care team can help you think through the next step.
            </p>
            <ContactForm />
            <Link
              href="/appointment"
              className="btn-3d btn-brand mt-8"
            >
              Request a consultation
            </Link>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="grid gap-5">
            <SceneFrame
              photos={["/services/hospital.jpg", "/services/nebulization.jpg"]}
              fallbackAlt="Care team serving families across Chennai"
              className="h-[260px] rounded-[1.7rem] border border-line bg-cream/60 shadow-card"
            />
            <div className="overflow-hidden rounded-2xl border border-line shadow-card">
              <iframe
                title="The Complete Health Care, Mugalivakkam, Chennai"
                src={mapEmbed}
                className="h-[280px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {cards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-2xl border border-line bg-white p-5 shadow-card"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                    {card.label}
                  </p>
                  {"href" in card && card.href ? (
                    <a
                      href={card.href}
                      className="mt-2 block font-semibold leading-7 text-ink transition-colors hover:text-brand"
                    >
                      {card.lines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </a>
                  ) : (
                    <p className="mt-2 font-semibold leading-7 text-ink">
                      {card.lines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
