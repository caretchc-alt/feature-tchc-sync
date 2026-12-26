"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { submitContact, type ApiSuccess } from "@/lib/api";
import { contactSchema, type ContactValues } from "@/lib/schemas";

const inputCls =
  "mt-2 block w-full border-0 border-b border-slate-300 bg-transparent px-0 py-3 text-ink outline-none transition focus:border-brand focus:ring-0";
const inputErr = "border-[#C0392B] focus:border-[#C0392B]";
const labelCls = "text-sm font-semibold text-ink";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <span role="alert" className="mt-1.5 block text-xs font-medium text-[#C0392B]">
      {message}
    </span>
  );
}

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", phone: "", email: "", message: "" },
  });

  const [success, setSuccess] = useState<ApiSuccess | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  async function onSubmit(values: ContactValues) {
    setFailure(null);
    try {
      const res = await submitContact(values);
      setSuccess(res);
    } catch (err) {
      setFailure(
        err instanceof Error
          ? err.message
          : "We could not send your message. Please call us, we are available 24/7.",
      );
    }
  }

  if (success) {
    return (
      <div className="mt-8 rounded-2xl border border-healing/30 bg-healing-soft px-6 py-6">
        <p className="font-serif text-2xl font-medium text-ink">Thank you.</p>
        <p className="mt-2 leading-7 text-body">We will call you back shortly.</p>
      </div>
    );
  }

  return (
    <form
      className="mt-8 grid gap-x-5 gap-y-4 sm:grid-cols-2"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <label className={labelCls}>
        Your name *
        <input
          {...register("name")}
          autoComplete="name"
          placeholder="Full name"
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

      <label className={`${labelCls} sm:col-span-2`}>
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

      <label className={`${labelCls} sm:col-span-2`}>
        A little more about it *
        <textarea
          {...register("message")}
          rows={3}
          placeholder="Share anything that would help us understand"
          className={`${inputCls} ${errors.message ? inputErr : ""}`}
        />
        <FieldError message={errors.message?.message} />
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
          className="btn-3d btn-brand"
        >
          {isSubmitting ? "Sending…" : "Send an enquiry"}
        </button>
        <p className="text-xs leading-5 text-slate-500">For urgent help, call us directly, 24/7.</p>
      </div>
    </form>
  );
}
