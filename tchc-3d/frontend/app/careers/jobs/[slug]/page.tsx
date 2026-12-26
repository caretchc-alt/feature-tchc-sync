import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { fetchVacancy } from "@/lib/api";
import { site } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const id = Number(params.slug);
  const vacancy = await fetchVacancy(id).catch(() => null);
  return {
    title: vacancy ? `${vacancy.title} | The Complete Health Care` : "Job Opening | The Complete Health Care",
    description: vacancy
      ? `Apply for ${vacancy.title} at The Complete Health Care, Chennai.`
      : "Apply for a healthcare position at The Complete Health Care, Chennai.",
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const id = Number(params.slug);
  const vacancy = await fetchVacancy(id).catch(() => null);

  if (!vacancy) {
    notFound();
  }

  const jobImageMap: Record<string, string> = {
    nurse: "/services/nursing.jpg",
    caregiver: "/services/elder.jpg",
    caretaker: "/services/patient.jpg",
    nanny: "/services/patient.jpg",
    "patient care": "/services/patient.jpg",
  };

  const jobTitle = (vacancy.title || "").toLowerCase();
  const jobImage =
    Object.entries(jobImageMap).find(([key]) => jobTitle.includes(key))?.[1] ??
    "/services/nursing.jpg";

  const benefitsList = (vacancy.benefits || "")
    .split(",")
    .map((b: string) => b.trim())
    .filter(Boolean);

  return (
    <>
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
          <Reveal>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                {vacancy.reference}
              </p>
              <h1 className="mt-5 max-w-xl font-serif text-5xl font-medium leading-[1.02] tracking-tight text-ink sm:text-6xl">
                {vacancy.title}
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-8 text-body">
                {vacancy.location}&middot; {vacancy.employment_type}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={`/careers/apply/${vacancy.id}`}
                  className="btn-3d btn-primary"
                >
                  Apply Now
                </Link>
                <a href={site.phone1Href} className="btn-3d btn-brand btn-sm">
                  Call for details
                </a>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-[1.7rem] border border-line bg-white shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={jobImage}
                alt={`${vacancy.title} healthcare professional`}
                className="photo-warm h-full w-full object-cover sm:h-[360px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-navy/30" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-sm font-semibold text-white">
                  Join our team in {vacancy.location}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.6fr_1fr] lg:py-20">
          <div className="min-w-0">
            <Reveal>
              <h2 className="font-serif text-3xl font-medium text-ink">About this role</h2>
              <p className="mt-4 leading-7 text-body">
                {vacancy.responsibilities || "We are looking for a dedicated professional to join our care team."}
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h2 className="mt-12 font-serif text-3xl font-medium text-ink">Qualifications</h2>
              <p className="mt-4 leading-7 text-body">
                {vacancy.qualifications || "Relevant qualifications and experience preferred."}
              </p>
            </Reveal>

            {benefitsList.length > 0 && (
              <Reveal delay={60}>
                <h2 className="mt-12 font-serif text-3xl font-medium text-ink">Benefits</h2>
                <ul className="mt-6 space-y-3">
                  {benefitsList.map((b: string, i: number) => (
                    <li key={i} className="flex gap-3 leading-7 text-body">
                      <span className="flex shrink-0 text-healing">&#10003;</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {vacancy.deadline && (
              <Reveal delay={60}>
                <div className="mt-12 rounded-2xl border border-line bg-pale p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                    Application deadline
                  </p>
                  <p className="mt-1 font-serif text-xl font-medium text-ink">
                    {vacancy.deadline}
                  </p>
                </div>
              </Reveal>
            )}
          </div>

          <aside className="lg:sticky lg:top-32 lg:self-start">
            <Reveal delay={100}>
              <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
                  Job details
                </p>
                <table className="mt-4 w-full text-sm text-body">
                  <tbody>
                    <tr>
                      <td className="py-2 text-ink/60">Reference</td>
                      <td className="py-2 font-semibold text-ink">{vacancy.reference}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-ink/60">Location</td>
                      <td className="py-2 font-semibold text-ink">{vacancy.location}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-ink/60">Employment type</td>
                      <td className="py-2 font-semibold text-ink">{vacancy.employment_type}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-ink/60">Openings</td>
                      <td className="py-2 font-semibold text-ink">{vacancy.openings}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-ink/60">Experience</td>
                      <td className="py-2 font-semibold text-ink">
                        {vacancy.experience_min}+ years
                      </td>
                    </tr>
                    {vacancy.salary_min && vacancy.salary_max && (
                      <tr>
                        <td className="py-2 text-ink/60">Salary</td>
                        <td className="py-2 font-semibold text-ink">
                          &#8377;{vacancy.salary_min}&ndash;&#8377;{vacancy.salary_max}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <div className="mt-6">
                  <Link
                    href={`/careers/apply/${vacancy.id}`}
                    className="btn-3d btn-primary w-full"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
