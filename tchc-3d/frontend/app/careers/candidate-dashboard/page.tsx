"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export default function CandidateDashboardPage() {
  const [applications, setApplications] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("tchc_candidate_token");
    const candidate = localStorage.getItem("tchc_candidate");
    if (!token || !candidate) {
      setLoading(false);
      return;
    }
    const email = JSON.parse(candidate).email;
    fetch(`/api/careers/applications/me?email=${encodeURIComponent(email)}`)
      .then((res) => res.json())
      .then((data) => {
        setApplications(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const statusColors: Record<string, string> = {
    new: "bg-brand text-white",
    under_review: "bg-blue-100 text-blue-900 border-blue-200",
    shortlisted: "bg-amber-100 text-amber-900 border-amber-200",
    interview_scheduled: "bg-purple-100 text-purple-900 border-purple-200",
    selected: "bg-healing text-white",
    not_selected: "bg-slate-100 text-slate-900 border-slate-200",
    offer_sent: "bg-healing text-white",
    onboarding: "bg-healing text-white",
  };

  if (loading) {
    return (
      <section className="bg-cream">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <p className="text-body">Loading dashboard&hellip;</p>
        </div>
      </section>
    );
  }

  const candidate = localStorage.getItem("tchc_candidate");
  const name = candidate ? JSON.parse(candidate).full_name : "Candidate";

  return (
    <section className="bg-white min-h-screen">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                Candidate dashboard
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium text-ink">
                Welcome back, {name}
              </h1>
            </div>
            <Link href="/careers/jobs" className="btn-3d btn-primary">
              Browse jobs
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total applications", value: applications.length },
            { label: "New", value: applications.filter((a: any) => a.status === "new").length },
            { label: "Under review", value: applications.filter((a: any) => a.status === "under_review").length },
            { label: "Shortlisted", value: applications.filter((a: any) => a.status === "shortlisted").length },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-line bg-white p-6 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{card.label}</p>
              <p className="mt-2 font-serif text-3xl font-medium text-ink">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Reveal>
            <SectionHeading
              eyebrow="Your applications"
              title="Application history"
              lead="Track the status of each application you&rsquo;ve submitted."
            />
          </Reveal>

          {applications.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-line bg-pale p-12 text-center">
              <p className="text-body">No applications yet.</p>
              <Link href="/careers/jobs" className="btn-3d btn-brand mt-4">
                Apply for a job
              </Link>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-line overflow-hidden shadow-card">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-pale">
                    <th className="px-4 py-3 font-semibold text-ink">Reference</th>
                    <th className="px-4 py-3 font-semibold text-ink">Position</th>
                    <th className="px-4 py-3 font-semibold text-ink">Status</th>
                    <th className="px-4 py-3 font-semibold text-ink">Submitted</th>
                    <th className="px-4 py-3 font-semibold text-ink"></th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((a: any) => (
                    <tr key={a.reference} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 font-medium text-body">{a.reference}</td>
                      <td className="px-4 py-3 text-body">{a.position}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${statusColors[a.status] || "bg-line text-ink"}`}>
                          {a.status.replace(/_/g, " ").toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-body">
                        {a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={`/careers/application-status`}
                          className="text-brand font-medium hover:underline"
                        >
                          View details
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <Link href="/careers/candidate-login" className="btn-3d btn-light">
            Sign out
          </Link>
        </div>
      </div>
    </section>
  );
}
