import type { Metadata } from "next";
import ServiceDetail from "@/components/ServiceDetail";
import { getServiceBySlug } from "@/lib/services";
import { site } from "@/lib/site";

const service = getServiceBySlug("tracheostomy")!;

export const metadata: Metadata = {
  title: { absolute: `${service.seoTitle} in Anna Nagar, Chennai | TCHC` },
  description: `${service.description} Available in Anna Nagar, Chennai. Call ${site.phone1Display}, 24/7 doorstep care by The Complete Health Care.`,
};

export default function Page() {
  return <ServiceDetail service={service} location="Anna Nagar, Chennai" />;
}