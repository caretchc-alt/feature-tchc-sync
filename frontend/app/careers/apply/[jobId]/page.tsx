"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ApplicationForm from "@/components/careers/ApplicationForm";
import type { CareerJob } from "@/components/careers/types";
import { API_BASE } from "@/lib/api";

export default function CareerApplyPage() {
  const params = useParams<{ jobId: string }>();
  const jobId = decodeURIComponent(params?.jobId ?? "");

  const [job, setJob] = useState<CareerJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadJob() {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const res = await fetch(
          `${API_BASE}/api/careers/jobs/${encodeURIComponent(jobId)}`,
          { cache: "no-store" }
        );
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        if (!res.ok) {
          throw new Error(`Unable to load job details (${res.status}).`);
        }
        const data: CareerJob = await res.json();
        if (!cancelled) setJob(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load job details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadJob();
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  return (
    <div className="bg-cream min-h-[70vh]">
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-6">
          <Link
            href="/careers"
            className="text-xs font-bold uppercase tracking-[0.18em] text-healing hover:underline"
          >
            &larr; Back to All Openings
          </Link>
        </div>

        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl border border-line bg-white/70 p-8" />
        ) : notFound ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-card">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
              Job Not Found
            </p>
            <h1 className="mt-3 font-serif text-3xl font-medium text-ink">
              We couldn&rsquo;t find job &ldquo;{jobId}&rdquo;
            </h1>
            <p className="mt-3 text-sm text-body">
              This position may have been filled or the Job ID is invalid. Please browse
              our active openings.
            </p>
            <Link
              href="/careers"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-healing px-6 py-3 text-sm font-semibold text-white transition hover:bg-healing-hover"
            >
              View Open Positions
            </Link>
          </div>
        ) : error || !job ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center shadow-card">
            <h1 className="font-serif text-2xl font-medium text-ink">
              Unable to load application form
            </h1>
            <p className="mt-2 text-sm text-body">{error}</p>
            <Link
              href="/careers"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-healing px-6 py-3 text-sm font-semibold text-white transition hover:bg-healing-hover"
            >
              Back to Jobs
            </Link>
          </div>
        ) : (
          <ApplicationForm job={job} />
        )}
      </section>
    </div>
  );
}
