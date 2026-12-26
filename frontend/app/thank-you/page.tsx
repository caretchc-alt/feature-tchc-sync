import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Thank you, The Complete Health Care has received your request. We will call you back shortly, 24/7.",
};

const nextSteps = [
  ["We call you", "Our care team will call you in 30 minutes, 24/7, to understand your needs."],
  ["We plan together", "We agree on the care approach with your family and your doctor’s instructions."],
  ["Care begins at home", "Your nurse or caregiver visits as planned, with clear family updates."],
] as const;

export default function ThankYouPage({
  searchParams,
}: {
  searchParams?: { id?: string };
}) {
  const id = searchParams?.id;
  return (
    <section className="bg-pale">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-24">
        <Reveal>
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-healing text-white">
              <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.22em] text-brand">
              Enquiry received
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium text-ink sm:text-5xl">
              Thank you. We’re on it.
            </h1>
            <p className="mx-auto mt-4 max-w-xl leading-7 text-body">
              Our care team will call you in 30 minutes, 24/7.
              {id && (
                <>
                  {" "}
                  Your reference is{" "}
                  <strong className="text-ink">#TCHC-{id}</strong>, please keep it handy when we
                  speak.
                </>
              )}
            </p>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-12 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-ink">Next steps</h2>
            <ol className="mt-6 space-y-5">
              {nextSteps.map(([title, desc], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-healing font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-body">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
              <a
                href={site.phone1Href}
                className="btn-3d btn-primary"
              >
                Call {site.phone1Display}
              </a>
              <Link
                href="/services"
                className="btn-3d btn-light"
              >
                Browse services
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
