"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { hrFetchApplications, hrUpdateApplicationStatus } from "@/lib/api";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const HR_KEY = typeof window !== "undefined" ? (localStorage.getItem("tchc_hr_key") ?? "") : "";

const statusOptions = [
  "new",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "selected",
  "rejected",
  "offer_sent",
  "onboarding",
] as const;

export default function HRApplicationsPage({
  searchParams,
}: {
  searchParams?: { status?: string; search?: string; job?: string };
}) {
  const [applications, setApplications] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [saving, setSaving] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!HR_KEY) {
      setUnauthorized(true);
      setLoading(false);
      return;
    }
    hrFetchApplications(HR_KEY, searchParams)
      .then((data) => {
        setApplications(data || []);
        setLoading(false);
      })
      .catch(() => {
        setUnauthorized(true);
        setLoading(false);
      });
  }, [HR_KEY, searchParams?.status, searchParams?.search, searchParams?.job]);

  if (unauthorized) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
          <p className="text-body">HR admin key required.</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <p className="text-body">Loading applications&hellip;</p>
        </div>
      </section>
    );
  }

  async function updateStatus(id: number, status: string, notes: string | null) {
    setSaving((prev) => new Set([...prev, id]));
    try {
      await hrUpdateApplicationStatus(id, status, notes, HR_KEY);
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch {
      alert("Failed to update status");
    } finally {
      setSaving((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }

  return (
    <section className="bg-white min-h-screen">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                Applications
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium text-ink">
                Manage candidates
              </h1>
            </div>
            <Link href="/careers/jobs" className="btn-3d btn-brand">
              View public jobs
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink">Filter by status:</span>
            <div className="flex gap-2">
              {statusOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.set("status", s);
                    window.history.pushState({}, "", url);
                    // In production, use router.push; here we reload for simplicity
                    window.location.reload();
                  }}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold border-line text-ink hover:border-brand hover:text-brand transition-colors`}
                >
                  {s.replace(/_/g, " ").toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-line overflow-hidden shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-pale">
                <th className="px-4 py-3 font-semibold text-ink">Reference</th>
                <th className="px-4 py-3 font-semibold text-ink">Position</th>
                <th className="px-4 py-3 font-semibold text-ink">Candidate</th>
                <th className="px-4 py-3 font-semibold text-ink">Status</th>
                <th className="px-4 py-3 font-semibold text-ink">Submitted</th>
                <th className="px-4 py-3 font-semibold text-ink"></th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-body">
                    No applications found.
                  </td>
                </tr>
              ) : (
                applications.map((a: any) => (
                  <tr key={a.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium text-body">{a.reference}</td>
                    <td className="px-4 py-3 text-body">{a.position}</td>
                    <td className="px-4 py-3 text-body">{a.name}</td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => {
                          const newStatus = e.target.value as string;
                          updateStatus(a.id, newStatus, null);
                        }}
                        disabled={saving.has(a.id)}
                        className="rounded-lg border border-line px-2 py-1 text-sm text-ink outline-none focus:border-brand"
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, " ").toUpperCase()}
                          </option>
                        ))}
                      </select>
                      {saving.has(a.id) && <span className="text-xs text-slate-400">saving…</span>}
                    </td>
                    <td className="px-4 py-3 text-body">
                      {a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/careers/applications/${a.id}`}
                        className="text-brand font-medium hover:underline"
                      >
                        View details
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
