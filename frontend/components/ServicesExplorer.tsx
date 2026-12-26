"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ServiceCard from "@/components/ServiceCard";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

type FilterKey = "all" | "nursing" | "elder" | "post" | "doctor";

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "nursing", label: "Nursing" },
  { key: "elder", label: "Elder" },
  { key: "post", label: "Post Hospital" },
  { key: "doctor", label: "Doctor Visit" },
];

const filterTags: Record<string, FilterKey[]> = {
  injection: ["nursing"],
  dressing: ["nursing"],
  nursing: ["nursing"],
  tracheostomy: ["nursing"],
  ryles: ["nursing"],
  "bed-sore-dressing": ["nursing"],
  "diabetic-wound-dressing": ["nursing"],
  catheterization: ["nursing"],
  nebulization: ["nursing"],
  elder: ["elder"],
  elderHome: ["elder"],
  bedridden: ["elder"],
  patient: ["elder", "post"],
  "palliative-care": ["elder"],
  "supportive-care": ["elder"],
  physio: ["post"],
  hospital: ["post"],
  "icu-care-at-home": ["post", "nursing"],
  "doctor-visit-at-home": ["doctor"],
  "general-check-up-at-home": ["doctor"],
  "ecg-service": ["doctor"],
  "lab-test-at-home": ["doctor"],
  ambulance: ["doctor"],
};

export default function ServicesExplorer() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const inFilter = filter === "all" || (filterTags[s.slug] ?? []).includes(filter);
      if (!inFilter) return false;
      if (!q) return true;
      return `${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q);
    });
  }, [filter, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter services">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
                className={`btn-3d btn-sm ${
                filter === f.key ? "btn-primary" : "btn-light"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className="block w-full max-w-sm text-sm font-semibold text-ink">
          <span className="sr-only">Search services</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search care, e.g. dressing, elder, physio"
            className="w-full rounded-lg border border-line bg-white px-4 py-3 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-pale"
          />
        </label>
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500" aria-live="polite">
        Showing {visible.length} of {services.length} services
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((s) => (
            <ServiceCard
              key={s.slug}
              service={s}
              index={services.findIndex((x) => x.slug === s.slug)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-line bg-white px-6 py-10 text-center">
          <p className="font-serif text-2xl font-medium text-ink">No services match that search.</p>
          <p className="mx-auto mt-2 max-w-md leading-7 text-body">
            Tell us what your family needs and we will help you find the right next step.
          </p>
          <a
            href={site.phone1Href}
            className="btn-3d btn-primary mt-5"
          >
            Call {site.phone1Display}
          </a>
        </div>
      )}

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-cream px-6 py-7 sm:flex-row sm:items-center">
        <p className="font-serif text-2xl font-medium text-ink">Not sure which care?</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/appointment"
            className="btn-3d btn-brand"
          >
            Talk to us
          </Link>
          <a
            href={site.phone1Href}
            className="btn-3d btn-light"
          >
            Call {site.phone1Display}
          </a>
        </div>
      </div>
    </div>
  );
}
