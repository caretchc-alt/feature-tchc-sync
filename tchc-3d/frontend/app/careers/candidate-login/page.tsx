"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginCandidate } from "@/lib/api";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function CandidateLoginPage() {
  const router = useRouter();
  const [failure, setFailure] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setFailure(null);
    setIsSubmitting(true);
    try {
      const res = await loginCandidate(values);
      if (res.candidate) {
        localStorage.setItem("tchc_candidate_token", res.access_token);
        localStorage.setItem("tchc_candidate", JSON.stringify(res.candidate));
        router.push("/careers/candidate-dashboard");
      }
    } catch (err) {
      setFailure(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-2xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Candidate login"
            title="Welcome back"
            lead="Sign in to track your applications and manage your profile."
          />
        </Reveal>

        <div className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-9">
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
            <label className="text-sm font-semibold text-ink">
              Email address *
              <input
                {...form.register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="mt-1.5 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-pale"
              />
              {form.formState.errors.email && (
                <span className="mt-1 block text-xs font-medium text-[#C0392B]">{form.formState.errors.email.message}</span>
              )}
            </label>
            <label className="text-sm font-semibold text-ink">
              Password *
              <input
                {...form.register("password")}
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="mt-1.5 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-pale"
              />
              {form.formState.errors.password && (
                <span className="mt-1 block text-xs font-medium text-[#C0392B]">{form.formState.errors.password.message}</span>
              )}
            </label>

            {failure && (
              <p role="alert" className="rounded-lg border border-[#C0392B]/30 bg-red-50 px-4 py-3 text-sm font-medium text-[#C0392B]">
                {failure}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-3d btn-primary w-full"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>

            <p className="mt-6 text-center text-sm leading-6 text-body">
              Don&rsquo;t have an account?{" "}
              <a href="/contact" className="text-brand font-semibold">
                Contact us to register
              </a>
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link href="/" className="btn-3d btn-brand btn-sm">
                Back home
              </Link>
              <Link href="/careers/jobs" className="btn-3d btn-light btn-sm">
                View jobs
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
