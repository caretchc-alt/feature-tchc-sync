"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ConfirmationDetails from "@/components/careers/ConfirmationDetails";
import type { CareerApplicationConfirmation } from "@/components/careers/types";
import { API_BASE } from "@/lib/api";

export default function CareerConfirmationPage() {
  const params = useParams<{ applicationId: string }>();
  const applicationId = decodeURIComponent(params?.applicationId ?? "");

  const [application, setApplication] =
    useState<CareerApplicationConfirmation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!applicationId) {
      setError("Missing Application ID.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function loadConfirmation() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${API_BASE}/api/careers/applications/${encodeURIComponent(applicationId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? `Application ${applicationId} was not found.`
              : `Unable to load confirmation (${res.status}).`
          );
        }
        const data: CareerApplicationConfirmation = await res.json();
        if (!cancelled) setApplication(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load confirmation details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadConfirmation();
    return () => {
      cancelled = true;
    };
  }, [applicationId]);

  return (
    <div className="bg-cream min-h-[70vh]">
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:py-16">
        {loading ? (
          <div className="h-80 animate-pulse rounded-2xl border border-line bg-white/70 p-8" />
        ) : error || !application ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center shadow-card">
            <h1 className="font-serif text-3xl font-medium text-ink">
              Application Not Found
            </h1>
            <p className="mt-2 text-sm text-body">{error}</p>
            <div className="mt-6 flex justify-center gap-4">
              <Link
                href="/careers"
                className="inline-flex items-center justify-center rounded-full bg-healing px-6 py-3 text-sm font-semibold text-white transition hover:bg-healing-hover"
              >
                Back to Jobs
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-cream"
              >
                Go to Home
              </Link>
            </div>
          </div>
        ) : (
          <ConfirmationDetails application={application} />
        )}
      </section>
    </div>
  );
}
