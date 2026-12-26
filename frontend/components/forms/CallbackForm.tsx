"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { submitCallback, type ApiSuccess } from "@/lib/api";
import { callbackSchema, type CallbackValues } from "@/lib/schemas";
import useBackendServices from "@/lib/useBackendServices";
import { timeOptions } from "@/lib/site";
import AnimatedSelect from "./AnimatedSelect";

const inputCls =
  "mt-1.5 block w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-blue-100/60 outline-none transition focus:border-healing focus:bg-white/15";

export default function CallbackForm() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CallbackValues>({
    resolver: zodResolver(callbackSchema),
    defaultValues: { name: "", phone: "", service: "", preferredTime: "" },
  });

  const [success, setSuccess] = useState<ApiSuccess | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const serviceOptions = useBackendServices();

  async function onSubmit(values: CallbackValues) {
    setFailure(null);
    try {
      const res = await submitCallback(values);
      setSuccess(res);
    } catch (err) {
      setFailure(
        err instanceof Error ? err.message : "Please call us, we are available 24/7.",
      );
    }
  }

  if (success) {
    return (
      <p className="rounded-lg border border-healing/40 bg-white/10 px-5 py-4 text-sm font-medium leading-6 text-white">
        Thank you, we will call you back shortly. Reference #TCHC-{success.id}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold text-white">
        Your name *
        <input
          {...register("name")}
          autoComplete="name"
          placeholder="Full name"
          className={inputCls}
        />
        {errors.name && (
          <span role="alert" className="mt-1.5 block text-xs font-medium text-red-200">
            {errors.name.message}
          </span>
        )}
      </label>
      <label className="text-sm font-semibold text-white">
        Phone number *
        <input
          {...register("phone")}
          type="tel"
          autoComplete="tel"
          placeholder="+91"
          className={inputCls}
        />
        {errors.phone && (
          <span role="alert" className="mt-1.5 block text-xs font-medium text-red-200">
            {errors.phone.message}
          </span>
        )}
      </label>
      <div className="text-sm font-semibold text-white">
        <span>Care you need</span>
        <div className="mt-1.5">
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
                variant="dark"
                ariaLabel="Care you need"
              />
            )}
          />
        </div>
      </div>
      <div className="text-sm font-semibold text-white">
        <span>Best time to call</span>
        <div className="mt-1.5">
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
                variant="dark"
                ariaLabel="Best time to call"
              />
            )}
          />
        </div>
      </div>
      {failure && (
        <p
          role="alert"
          className="rounded-lg border border-red-300/40 bg-red-900/40 px-4 py-3 text-sm font-medium text-red-100 sm:col-span-2"
        >
          {failure}
        </p>
      )}
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-3d btn-primary w-fit sm:col-span-2"
      >
        {isSubmitting ? "Sending…" : "Request a call back"}
      </button>
    </form>
  );
}
