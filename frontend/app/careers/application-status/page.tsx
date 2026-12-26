"use client";

import { useEffect, useState } from "react";
import { fetchApplicationStatus } from "@/lib/api";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const stages: Array<{ key: string; label: string }> = [
  { key: "new", label: "Application Submitted" },
  { key: "under_review", label: "Under Review" },
  { key: "shortlisted", label: "Shortlisted" },
  { key: "interview_scheduled", label: "Interview Scheduled" },
  { key: "interview_completed", label: "Interview Completed" },
  { key: "selected", label: "Selected" },
  { key: "not_selected", label: "Not Selected" },
  { key: "offer_sent", label: "Offer Sent" },
  { key: "onboarding", label: "Onboarding" },
] as const;

export default function ApplicationStatusPage() {
  const [reference, setReference] = useState("");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkStatus() {
    if (!reference.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchApplicationStatus(reference);
      setData(res);
    } catch {
      setError("Application not found. Please check your reference number.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Track application"
            title="Application status"
            lead="Enter your application reference number to check the status of your application."
          />
        </Reveal>

        <div className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-9">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-ink">
              Application reference *
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. APP-A1B2C3D4"
                className="mt-1.5 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-pale"
              />
            </label>
            <button
              onClick={checkStatus}
              disabled={loading}
              className="btn-3d btn-primary"
            >
              {loading ? "Checking…" : "Check status"}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg border border-[#C0392B]/30 bg-red-50 px-4 py-3 text-sm font-medium text-[#C0392B]">
              {error}
            </p>
          )}

          {data && (
            <div className="mt-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                    Position
                  </p>
                  <p className="font-serif text-xl font-medium text-ink">{data.position}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                    Reference
                  </p>
                  <p className="font-serif text-xl font-medium text-brand">
                    {data.reference}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Current status
                </p>
                <div className="mt-2 flex items-center gap-2 rounded-lg border bg-white px-3 py-2">
                  <span className="text-sm font-semibold text-body">{data.status}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Submitted:{data.submitted_at ? new Date(data.submitted_at).toLocaleDateString() : "-"}
                </p>
              </div>

              {data.history && data.history.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-serif text-2xl font-medium text-ink mb-4">Status history</h3>
                  <div className="space-y-4">
                    {data.history.map((h: any, i: number) => (
                      <div key={i} className="flex gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-xs font-bold text-body">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-medium text-ink">{h.to}</p>
                          {h.changed_by && (
                            <p className="text-xs text-slate-500">
                              Updated by {h.changed_by}&middot;{" "}
                              {h.changed_at ? new Date(h.changed_at).toLocaleDateString() : "-"}
                            </p>
                          )}
                          {h.notes && <p className="text-sm text-body">{h.notes}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
