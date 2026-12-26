import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { fetchVacancies, type JobVacancy } from "@/lib/api";

export const metadata: Metadata = {
  title: "Job Openings | The Complete Health Care",
  description: "Explore current job vacancies at The Complete Health Care, Chennai.",
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams?: { status?: string };
}) {
  const vacancies: JobVacancy[] = await fetchVacancies(searchParams?.status).catch(() => []);

  return (
    <>
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                Job openings
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
                Explore current vacancies
              </h1>
              <p className="mt-4 leading-7 text-body">
                Browse our open positions in nursing, caregiving and support roles across
                Chennai. Only published and active vacancies accept applications.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          {vacancies.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-12 text-center shadow-card">
              <p className="font-serif text-2xl font-medium text-ink">No open vacancies at the moment.</p>
              <p className="mt-2 text-body">Please check back later or send us your interest.</p>
              <Link href="/contact" className="btn-3d btn-brand mt-6">
                Contact us
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {vacancies.map((v) => (
                <Link
                  key={v.id}
                  href={`/careers/jobs/${v.id}`}
                  className="block overflow-hidden rounded-2xl border border-line bg-white shadow-card hover:border-brand/40 transition-colors duration-300"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <span className="text-xs font-bold uppercase tracking-[0.18em] text-healing">
                        {v.reference}
                      </span>
                      <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-body">
                        {v.status}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-medium text-ink">{v.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{v.location}</p>
                    <ul className="mt-4 space-y-2 text-sm text-body">
                      {v.employment_type && (
                        <li className="flex items-center gap-2">
                          <span className="text-ink/60">Type:</span>{v.employment_type}
                        </li>
                      )}
                      {v.salary_min && v.salary_max && (
                        <li className="flex items-center gap-2">
                          <span className="text-ink/60">Salary:</span>
                          &#8377;{v.salary_min}&ndash;&#8377;{v.salary_max}
                        </li>
                      )}
                      {v.experience_min != null && (
                        <li className="flex items-center gap-2">
                          <span className="text-ink/60">Experience:</span>
                          {v.experience_min}+ years
                        </li>
                      )}
                      {v.openings > 1 && (
                        <li className="flex items-center gap-2">
                          <span className="text-ink/60">Openings:</span>{v.openings}
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className="bg-pale px-6 py-4">
                    <span className="btn-3d btn-brand btn-sm">Apply now</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
