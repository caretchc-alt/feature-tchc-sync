import type { Metadata } from "next";
import Link from "next/link";
import SceneFrame from "@/components/three/SceneFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "This page does not exist. Browse our home healthcare services in Chennai or call us, we are available 24/7.",
};

export default function NotFound() {
  return (
    <section className="bg-cream">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-16 text-center sm:px-8 lg:py-24">
        <SceneFrame
          photos={["/services/bed-sore-dressing.jpg", "/services/ecg-service.jpg"]}
          fallbackAlt="Nurse providing care at home in Chennai"
          className="h-[280px] w-full max-w-xl rounded-[1.7rem] border border-line bg-cream/60 shadow-card sm:h-[340px]"
        />
        <h1 className="mt-10 font-serif text-4xl font-medium text-ink sm:text-5xl">
          This room does not exist.
        </h1>
        <p className="mt-4 max-w-md leading-7 text-body">
          The page you are looking for has moved, or was never in this house. Let’s get you back
          to care.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="btn-3d btn-primary"
          >
            Back home
          </Link>
          <Link
            href="/services"
            className="btn-3d btn-brand"
          >
            Search services
          </Link>
          <a
            href={site.phone1Href}
            className="btn-3d btn-light"
          >
            Call {site.phone1Display}
          </a>
        </div>
      </div>
    </section>
  );
}
