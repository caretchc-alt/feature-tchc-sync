import Link from "next/link";
import type { CareerApplicationConfirmation } from "./types";

interface ConfirmationDetailsProps {
  application: CareerApplicationConfirmation;
}

const NEXT_STEPS = [
  {
    step: "01",
    title: "Application Received",
    desc: "Your profile and documents have been safely recorded.",
  },
  {
    step: "02",
    title: "HR Screening",
    desc: "Our Chennai recruitment team reviews your qualifications and experience.",
  },
  {
    step: "03",
    title: "Interview",
    desc: "Shortlisted candidates are invited for an in-person or phone discussion.",
  },
  {
    step: "04",
    title: "Joining",
    desc: "Onboarding, orientation, and placement with our care team.",
  },
];

export default function ConfirmationDetails({
  application,
}: ConfirmationDetailsProps) {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-healing">
          Application Confirmed
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
          Application received, <em className="italic text-healing">with kindness.</em>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-body">
          Thank you for applying to The Complete Health Care, Chennai. Please save your
          Application ID for future reference.
        </p>

        <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-cream/60 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-body">
              Application ID
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-healing">
              {application.application_id}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-body">
              Job ID &amp; Role
            </p>
            <p className="mt-1 text-base font-semibold text-ink">
              {application.job_id} - {application.job_title}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-body">
              Applicant Name
            </p>
            <p className="mt-1 text-base font-semibold text-ink">
              {application.applicant_name}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-body">
              Mobile Number
            </p>
            <p className="mt-1 text-base font-semibold text-ink">
              {application.mobile}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-body">
              Current Status
            </p>
            <p className="mt-1 text-base font-semibold text-healing">
              {application.status}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
          What Happens Next
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {NEXT_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-line bg-cream/40 p-4"
            >
              <span className="text-xs font-bold tracking-[0.18em] text-healing">
                {item.step}
              </span>
              <h3 className="mt-2 font-serif text-lg font-medium text-ink">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-body">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <Link
            href="/careers"
            className="inline-flex items-center justify-center rounded-full bg-healing px-6 py-3 text-sm font-semibold text-white shadow-cta transition hover:bg-healing-hover"
          >
            Back to Jobs
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-cream"
          >
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
