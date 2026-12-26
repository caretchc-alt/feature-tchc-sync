"use client";

import Link from "next/link";
import type { Service } from "@/lib/services";

/** Editorial service card, big photograph, serif name, quiet border. */
export default function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index?: number;
}) {
  const objectPosition =
    service.slug === "injection"
      ? "50% 26%"
      : service.slug === "dressing"
        ? "50% 18%"
        : "center";

  return (
    <Link
      href={service.path}
      className="lift group block overflow-hidden rounded-[1.25rem] border border-line bg-white shadow-card hover:border-brand/40"
    >
      <div className="relative h-60 overflow-hidden bg-pale">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={service.image}
          alt={`${service.name} in-home care`}
          loading="lazy"
          className="photo-warm h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          style={{ objectPosition }}
          onError={(e) => {
            const t = e.currentTarget;
            t.onerror = null;
            t.src = "/services/patient.jpg";
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/tchc-mark.png"
          alt=""
          className="absolute right-3 top-3 h-11 w-11 object-contain drop-shadow-md"
        />
        {typeof index === "number" && (
          <span className="absolute bottom-3 left-3 rounded-md bg-navy/80 px-2 py-1 font-serif text-sm italic text-white">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-healing">
          {service.category}
        </p>
        <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-ink">
          {service.name}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">{service.summary}</p>
        <span className="btn-3d btn-light btn-sm mt-4">
          Learn more
          <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
