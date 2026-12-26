"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { submitAppointment, type ApiSuccess } from "@/lib/api";
import { indianPhone, nameField } from "@/lib/schemas";
import type { Service } from "@/lib/services";
import { site } from "@/lib/site";

const enquirySchema = z.object({
  name: nameField,
  phone: indianPhone,
  preferredDate: z.string().optional(),
  message: z
    .string()
    .trim()
    .max(2000)
    .refine((v) => v.length === 0 || v.length >= 10, {
      message: "Please add a short note (at least 10 characters) or leave it blank",
    })
    .optional(),
});

type EnquiryValues = z.infer<typeof enquirySchema>;

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-line bg-slate-50 px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-pale";

export default function EnquiryCard({ service }: { service: Service }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: "", phone: "", preferredDate: "", message: "" },
  });

  const [success, setSuccess] = useState<ApiSuccess | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];
  const whatsappText = encodeURIComponent(
    `Hello TCHC, I'm interested in ${service.name} at home in Chennai. Please share details.`,
  );

  async function onSubmit(values: EnquiryValues) {
    setFailure(null);
    try {
      const res = await submitAppointment({
        name: values.name,
        phone: values.phone,
        email: "",
        service: service.name,
        preferredDate: values.preferredDate ?? "",
        preferredTime: "",
        message: values.message ?? "",
        consent: true,
      });
      setSuccess(res);
    } catch (err) {
      setFailure(
        err instanceof Error
          ? err.message
          : "We could not send your request. Please call us instead.",
      );
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white/90 p-6 shadow-card backdrop-blur">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Plan this care</p>
      <h3 className="mt-2 font-serif text-2xl font-medium text-ink">{service.name}</h3>
      <p className="mt-1.5 inline-block rounded-md bg-pale px-2.5 py-1 text-xs font-semibold text-brand">
        {service.category}
      </p>

      {success ? (
        <div className="mt-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-healing text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <p className="mt-4 font-serif text-xl font-medium text-ink">Request received</p>
          <p className="mt-2 text-sm leading-6 text-body">
            Our care team will call you in 30 minutes, 24/7.
          </p>
          <p className="mt-3 text-xs font-semibold text-slate-500">Reference #TCHC-{success.id}</p>
        </div>
      ) : (
        <form className="mt-5 grid gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="text-sm font-semibold text-ink">
            Full name *
            <input
              {...register("name")}
              autoComplete="name"
              placeholder="Your name"
              className={inputCls}
            />
            {errors.name && (
              <span role="alert" className="mt-1 block text-xs font-medium text-[#C0392B]">
                {errors.name.message}
              </span>
            )}
          </label>
          <label className="text-sm font-semibold text-ink">
            Phone number *
            <input
              {...register("phone")}
              type="tel"
              autoComplete="tel"
              placeholder="+91"
              className={inputCls}
            />
            {errors.phone && (
              <span role="alert" className="mt-1 block text-xs font-medium text-[#C0392B]">
                {errors.phone.message}
              </span>
            )}
          </label>
          <label className="text-sm font-semibold text-ink">
            Preferred date
            <input {...register("preferredDate")} type="date" min={today} className={inputCls} />
          </label>
          <label className="text-sm font-semibold text-ink">
            Anything we should know (optional)
            <textarea
              {...register("message")}
              rows={2}
              placeholder="A short note helps us prepare"
              className={inputCls}
            />
            {errors.message && (
              <span role="alert" className="mt-1 block text-xs font-medium text-[#C0392B]">
                {errors.message.message}
              </span>
            )}
          </label>

          {failure && (
            <p
              role="alert"
              className="rounded-lg border border-[#C0392B]/30 bg-red-50 px-3 py-2.5 text-xs font-medium text-[#C0392B]"
            >
              {failure}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-3d btn-primary"
          >
            {isSubmitting ? "Sending…" : "Request care"}
          </button>
          <a
            href={site.phone1Href}
            className="btn-3d btn-light"
          >
            Call now, {site.phone1Display}
          </a>
          <a
            href={`https://wa.me/919176003303?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="btn-3d btn-light btn-sm justify-self-center"
          >
            Share on WhatsApp
          </a>
        </form>
      )}
    </div>
  );
}
