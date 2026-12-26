"use client";

import { useEffect, useState } from "react";
import { fetchServices, type BackendService } from "./api";
import { services as fallbackServices } from "./services";

/**
 * Service list for form dropdowns, loaded from the backend catalogue
 * (GET /api/services) so bookings always offer the live services.
 * Falls back to the built in list if the API is unreachable.
 */
export default function useBackendServices(): BackendService[] {
  const [list, setList] = useState<BackendService[]>(() =>
    fallbackServices.map((s) => ({ slug: s.slug, name: s.name })),
  );

  useEffect(() => {
    let alive = true;
    fetchServices()
      .then((data) => {
        if (alive && data.length > 0) setList(data);
      })
      .catch(() => {
        /* keep the built in fallback list */
      });
    return () => {
      alive = false;
    };
  }, []);

  return list;
}
