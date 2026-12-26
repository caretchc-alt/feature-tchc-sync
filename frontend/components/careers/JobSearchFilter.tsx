"use client";

import AnimatedSelect from "@/components/forms/AnimatedSelect";

interface JobSearchFilterProps {
  search: string;
  category: string;
  location: string;
  experience: string;
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onExperienceChange: (val: string) => void;
  onReset: () => void;
}

const CATEGORIES = ["All", "Nursing", "Elder Care", "Childcare", "Patient Care"];
const LOCATIONS = ["All", "Chennai", "Mugalivakkam", "Anna Nagar", "Adyar", "Velachery"];
const EXPERIENCES = ["All", "0-2 Years", "0-3 Years", "1-3 Years", "1-4 Years", "1-5 Years", "2-5 Years"];

export default function JobSearchFilter({
  search,
  category,
  location,
  experience,
  onSearchChange,
  onCategoryChange,
  onLocationChange,
  onExperienceChange,
  onReset,
}: JobSearchFilterProps) {
  const hasFilters =
    search.trim() !== "" ||
    category !== "All" ||
    location !== "All" ||
    experience !== "All";

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="career-search"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-ink"
          >
            Search Role or ID
          </label>
          <input
            id="career-search"
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="e.g. Staff Nurse, TCHC-001"
            className="h-[46px] w-full rounded-xl border border-line bg-cream/40 px-4 text-sm text-ink outline-none transition focus:border-healing focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-ink">
            Category
          </label>
          <AnimatedSelect
            value={category}
            onChange={onCategoryChange}
            options={CATEGORIES}
            ariaLabel="Filter by Category"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-ink">
            Location
          </label>
          <AnimatedSelect
            value={location}
            onChange={onLocationChange}
            options={LOCATIONS}
            ariaLabel="Filter by Location"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-ink">
            Experience
          </label>
          <AnimatedSelect
            value={experience}
            onChange={onExperienceChange}
            options={EXPERIENCES}
            ariaLabel="Filter by Experience"
          />
        </div>
      </div>

      {hasFilters && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-healing hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
