"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const HR_KEY = typeof window !== "undefined" ? localStorage.getItem("tchc_hr_key") : null;

export default function HRVacanciesPage() {
  const [vacancies, setVacancies] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!HR_KEY) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }
    fetch(`/api/careers/vacancies`, {
      headers: { "x-hr-key": HR_KEY },
    })
      .then((res) => res.json())
      .then((data) => {
        setVacancies(data || []);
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
          <p className="text-body">HR admin key required. <Link href="/admin/careers">Go to HR dashboard</Link>.</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <p className="text-body">Loading vacancies&hellip;</p>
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
                Job vacancies
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium text-ink">
                Manage job openings
              </h1>
            </div>
            <Link href="/admin/careers/vacancies/new" className="btn-3d btn-primary">
              Add vacancy
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 rounded-xl border border-line overflow-hidden shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-pale">
                <th className="px-4 py-3 font-semibold text-ink">Reference</th>
                <th className="px-4 py-3 font-semibold text-ink">Title</th>
                <th className="px-4 py-3 font-semibold text-ink">Location</th>
                <th className="px-4 py-3 font-semibold text-ink">Status</th>
                <th className="px-4 py-3 font-semibold text-ink">Openings</th>
                <th className="px-4 py-3 font-semibold text-ink">Created</th>
                <th className="px-4 py-3 font-semibold text-ink"></th>
              </tr>
            </thead>
            <tbody>
              {vacancies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-body">
                    No vacancies found. <Link href="/admin/careers/vacancies/new" className="text-brand font-semibold">Add one</Link>.
                  </td>
                </tr>
              ) : (
                vacancies.map((v: any) => (
                  <tr key={v.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium text-body">{v.reference}</td>
                    <td className="px-4 py-3 text-body">{v.title}</td>
                    <td className="px-4 py-3 text-body">{v.location}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                        v.status === "published" ? "bg-healing text-white border-healing" : "bg-line text-ink border-line"
                      }`}>
                        {v.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-body">{v.openings}</td>
                    <td className="px-4 py-3 text-body">{v.created_at ? new Date(v.created_at).toLocaleDateString() : "-"}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/careers/vacancies/${v.id}`} className="text-brand font-medium hover:underline">
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
