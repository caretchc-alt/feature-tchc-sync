"use client";

import { useCallback, useEffect, useState } from "react";
import JobListItem from "@/components/careers/JobListItem";
import JobSearchFilter from "@/components/careers/JobSearchFilter";
import type { CareerJob } from "@/components/careers/types";
import { API_BASE } from "@/lib/api";

export default function CareersPage() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [experience, setExperience] = useState("All");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category !== "All") params.set("category", category);
      if (location !== "All") params.set("location", location);
      if (experience !== "All") params.set("experience", experience);

      const qs = params.toString();
      const res = await fetch(
        `${API_BASE}/api/careers/jobs${qs ? `?${qs}` : ""}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error(`Unable to load job openings (${res.status}).`);
      }
      const data = await res.json();
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load job openings right now."
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, location, experience]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setLocation("All");
    setExperience("All");
  };

  return (
    <div className="bg-cream min-h-[70vh]">
      <section className="border-b border-line bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-healing">
            CAREERS AT TCHC
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Join the team that brings{" "}
            <em className="italic text-healing">care home.</em>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-body sm:text-lg">
            Explore current opportunities at The Complete Health Care, Chennai. We are
            looking for compassionate nurses, caregivers, and patient care professionals
            who believe in dignified care at home.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-healing">
            01 &middot; Search &amp; Filter Openings
          </p>
          <JobSearchFilter
            search={search}
            category={category}
            location={location}
            experience={experience}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onLocationChange={setLocation}
            onExperienceChange={setExperience}
            onReset={handleReset}
          />
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-healing">
            02 &middot; Open Positions ({loading ? "..." : jobs.length})
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl border border-line bg-white/70 p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-card">
            <h2 className="font-serif text-2xl font-medium text-ink">
              Could not load job openings
            </h2>
            <p className="mt-2 text-sm text-body">{error}</p>
            <button
              type="button"
              onClick={fetchJobs}
              className="mt-5 inline-flex items-center justify-center rounded-full bg-healing px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-healing-hover"
            >
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-card">
            <h2 className="font-serif text-2xl font-medium text-ink">
              No matching positions found
            </h2>
            <p className="mt-2 text-sm text-body">
              Try adjusting your search or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 inline-flex items-center justify-center rounded-full bg-healing px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-healing-hover"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {jobs.map((job) => (
              <JobListItem key={job.job_id} job={job} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
