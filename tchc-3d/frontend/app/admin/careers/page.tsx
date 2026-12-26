"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { hrFetchDashboard } from "@/lib/api";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const HR_KEY = typeof window !== "undefined" ? localStorage.getItem("tchc_hr_key") : null;

export default function HRDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!HR_KEY) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }
    hrFetchDashboard(HR_KEY)
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setUnauthorized(true);
        setLoading(false);
      });
  }, []);

  if (unauthorized) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
          <Reveal>
            <h1 className="font-serif text-4xl font-medium text-ink">HR Admin Access</h1>
          </Reveal>
          <div className="mt-10 rounded-2xl border border-line bg-white p-12 shadow-card">
            <p className="text-sm font-semibold text-ink">HR admin key</p>
            <input
              id="hr-key"
              type="password"
              placeholder="Enter HR admin key"
              className="mt-1.5 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-pale"
            />
            <button
              onClick={() => {
                const key = (document.getElementById("hr-key") as HTMLInputElement).value;
                if (key) {
                  localStorage.setItem("tchc_hr_key", key);
                  window.location.reload();
                }
              }}
              className="btn-3d btn-primary mt-4 w-fit"
            >
              Enter
            </button>
            <p className="mt-4 text-xs text-slate-500">
              Contact your HR administrator for the access key. Set the HR_ADMIN_KEY
              environment variable on the backend.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <p className="text-body">Loading dashboard&hellip;</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white min-h-screen">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                HR dashboard
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium text-ink">
                Recruitment overview
              </h1>
            </div>
            <div className="flex gap-3">
              <Link href="/admin/careers/vacancies" className="btn-3d btn-primary">
                Manage vacancies
              </Link>
              <Link href="/admin/careers/applications" className="btn-3d btn-brand">
                View applications
              </Link>
              <button
                onClick={() => {
                  localStorage.removeItem("tchc_hr_key");
                  window.location.reload();
                }}
                className="btn-3d btn-light"
              >
                Sign out
              </button>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total applications", value: stats?.total_applications ?? 0, color: "text-brand" },
            { label: "New applications", value: stats?.new_applications ?? 0, color: "text-blue-600" },
            { label: "Under review", value: stats?.under_review ?? 0, color: "text-amber-600" },
            { label: "Shortlisted", value: stats?.shortlisted ?? 0, color: "text-purple-600" },
            { label: "Interviews", value: stats?.interviews_scheduled ?? 0, color: "text-indigo-600" },
            { label: "Selected", value: stats?.selected_candidates ?? 0, color: "text-healing" },
            { label: "Rejected", value: stats?.rejected_candidates ?? 0, color: "text-[#C0392B]" },
            { label: "Active vacancies", value: stats?.active_vacancies ?? 0, color: "text-navy" },
          ].map((card, i) => (
            <Reveal key={card.label} delay={i * 40}>
              <div className="rounded-2xl border border-line bg-white p-6 shadow-card lift">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{card.label}</p>
                <p className={`mt-2 font-serif text-3xl font-medium ${card.color}`}>{card.value}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Quick actions</p>
            <div className="mt-4 flex flex-col gap-3">
              <Link href="/admin/careers/vacancies" className="btn-3d btn-brand w-full">
                Add new vacancy
              </Link>
              <Link href="/admin/careers/applications?status=new" className="btn-3d btn-light w-full">
                Review new applications
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
