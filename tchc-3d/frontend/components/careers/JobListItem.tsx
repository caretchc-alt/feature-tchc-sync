import Image from "next/image";
import Link from "next/link";
import type { CareerJob } from "./types";

interface JobListItemProps {
  job: CareerJob;
}

export default function JobListItem({ job }: JobListItemProps) {
  return (
    <article className="lift flex flex-col gap-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl bg-cream sm:h-32 sm:w-44">
          <Image
            src={job.image || job.image_url}
            alt={`${job.title} at The Complete Health Care`}
            fill
            sizes="(max-width: 640px) 100vw, 176px"
            className="object-cover"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-healing-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-healing">
              {job.job_id}
            </span>
            <span className="inline-flex items-center rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
              {job.category}
            </span>
          </div>

          <h2 className="font-serif text-2xl font-medium text-ink sm:text-[26px]">
            {job.title}
          </h2>

          <p className="max-w-2xl text-sm leading-6 text-body sm:text-base">
            {job.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-ink/80 sm:text-sm">
            <span>
              <strong className="font-semibold text-ink">Location:</strong> {job.location}
            </span>
            <span>
              <strong className="font-semibold text-ink">Experience:</strong> {job.experience}
            </span>
            <span>
              <strong className="font-semibold text-ink">Vacancies:</strong> {job.vacancies}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center md:pl-4">
        <Link
          href={`/careers/apply/${encodeURIComponent(job.job_id)}`}
          className="inline-flex w-full items-center justify-center rounded-full bg-healing px-6 py-3 text-sm font-semibold text-white shadow-cta transition hover:bg-healing-hover md:w-auto"
        >
          Apply Now
        </Link>
      </div>
    </article>
  );
}
