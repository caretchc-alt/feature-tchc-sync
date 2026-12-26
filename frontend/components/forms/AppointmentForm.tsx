"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { submitAppointment, type ApiSuccess } from "@/lib/api";
import { appointmentSchema, type AppointmentValues } from "@/lib/schemas";
import useBackendServices from "@/lib/useBackendServices";
import { timeOptions } from "@/lib/site";
import AnimatedSelect from "./AnimatedSelect";

const inputCls =
  "mt-2 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-pale";
const inputErr = "border-[#C0392B] focus:border-[#C0392B] focus:ring-red-50";
const labelCls = "text-sm font-semibold text-ink";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <span role="alert" className="mt-1.5 block text-xs font-medium text-[#C0392B]">
      {message}
    </span>
  );
}

export default function AppointmentForm({
  initialService = "",
}: {
  initialService?: string;
}) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      service: initialService,
      preferredDate: "",
      preferredTime: "",
      message: "",
      consent: false,
    },
  });

  const [success, setSuccess] = useState<ApiSuccess | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const serviceOptions = useBackendServices();

  const today = new Date().toISOString().split("T")[0];

  async function onSubmit(values: AppointmentValues) {
    setFailure(null);
    try {
      const res = await submitAppointment(values);
      setSuccess(res);
    } catch (err) {
      setFailure(
        err instanceof Error
          ? err.message
          : "We could not send your request. Please call us, we are available 24/7.",
      );
    }
  }

  if (success) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-healing text-white">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <h3 className="mt-6 font-serif text-3xl font-medium text-ink">Request received</h3>
        <p className="mt-3 max-w-sm leading-7 text-body">
          Our care team will call you in 30 minutes, 24/7.
        </p>
        <p className="mt-5 rounded-lg bg-pale px-4 py-2 text-sm font-semibold text-brand">
          Reference ID: #TCHC-{success.id}
        </p>
        <button
          type="button"
          onClick={() => {
            setSuccess(null);
            reset();
          }}
          className="btn-3d btn-primary mt-7"
        >
          Book another visit
        </button>
      </div>
    );
  }

  return (
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label className={labelCls}>
        Full name *
        <input
          {...register("name")}
          autoComplete="name"
          placeholder="Your name"
          className={`${inputCls} ${errors.name ? inputErr : ""}`}
        />
        <FieldError message={errors.name?.message} />
      </label>

      <label className={labelCls}>
        Phone number *
        <input
          {...register("phone")}
          type="tel"
          autoComplete="tel"
          placeholder="+91"
          className={`${inputCls} ${errors.phone ? inputErr : ""}`}
        />
        <FieldError message={errors.phone?.message} />
      </label>

      <label className={labelCls}>
        Email (optional)
        <input
          {...register("email")}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={`${inputCls} ${errors.email ? inputErr : ""}`}
        />
        <FieldError message={errors.email?.message} />
      </label>

      <div className={labelCls}>
        <span>Type of support</span>
        <div className="mt-2">
          <Controller
            name="service"
            control={control}
            render={({ field }) => (
              <AnimatedSelect
                value={field.value ?? ""}
                onChange={(v) => field.onChange(v)}
                options={[
                  ...serviceOptions.map((s) => s.name),
                  "Something else",
                ]}
                placeholder="Select care needed"
                ariaLabel="Type of support"
              />
            )}
          />
        </div>
        <FieldError message={errors.service?.message} />
      </div>

      <label className={labelCls}>
        Preferred date
        <input
          {...register("preferredDate")}
          type="date"
          min={today}
          className={`${inputCls} ${errors.preferredDate ? inputErr : ""}`}
        />
        <FieldError message={errors.preferredDate?.message} />
      </label>

      <div className={labelCls}>
        <span>Preferred time</span>
        <div className="mt-2">
          <Controller
            name="preferredTime"
            control={control}
            render={({ field }) => (
              <AnimatedSelect
                value={field.value ?? ""}
                onChange={(v) => field.onChange(v)}
                options={[
                  { value: "", label: "Any time" },
                  ...timeOptions.map((t) => ({ value: t, label: t })),
                ]}
                placeholder="Any time"
                ariaLabel="Preferred time"
              />
            )}
          />
        </div>
        <FieldError message={errors.preferredTime?.message} />
      </div>

      <label className={`${labelCls} sm:col-span-2`}>
        Anything we should know *
        <textarea
          {...register("message")}
          rows={3}
          placeholder="A short note helps us prepare"
          className={`${inputCls} ${errors.message ? inputErr : ""}`}
        />
        <FieldError message={errors.message?.message} />
      </label>

      <label className="flex items-start gap-3 text-sm leading-6 text-body sm:col-span-2">
        <input
          type="checkbox"
          {...register("consent")}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#2E7D5B]"
        />
        <span>
          I agree to be contacted by The Complete Health Care about my enquiry. *
          <FieldError message={errors.consent?.message} />
        </span>
      </label>

      {failure && (
        <p
          role="alert"
          className="rounded-lg border border-[#C0392B]/30 bg-red-50 px-4 py-3 text-sm font-medium text-[#C0392B] sm:col-span-2"
        >
          {failure}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-3d btn-primary"
        >
          {isSubmitting ? "Sending…" : "Request a call back"}
        </button>
        <p className="text-xs leading-5 text-slate-500">
          For urgent help, call us directly, 24/7.
        </p>
      </div>
    </form>
  );
}
