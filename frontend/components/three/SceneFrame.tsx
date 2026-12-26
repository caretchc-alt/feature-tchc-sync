"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type MutableRefObject } from "react";

const PhotoScene = dynamic(() => import("./PhotoScene"), { ssr: false });
const JourneyScene = dynamic(() => import("./JourneyScene"), { ssr: false });

interface SceneFrameProps {
  /** Real photographs shown as framed planes in 3D (1–3). First is the static fallback. */
  photos: string[];
  fallbackAlt?: string;
  className?: string;
  /** Render the scroll-driven hospital/home/recovery journey instead. */
  journey?: boolean;
  /** Scroll progress (0/1) shared with the journey camera. */
  progressRef?: MutableRefObject<number>;
  /** Force the static photo fallback regardless of capability. */
  photoOnly?: boolean;
}

function canUse3D(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 768) return false;
  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string; saveData?: boolean };
  };
  const conn = nav.connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Lazy real-photo 3D frame. The static photo underneath is used outright on
 * mobile / reduced-motion / slow connections, and fades away only once the
 * 3D photo textures have actually loaded.
 */
export default function SceneFrame({
  photos,
  fallbackAlt = "",
  className = "",
  journey = false,
  progressRef,
  photoOnly = false,
}: SceneFrameProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fallbackProgress = useRef(0.5);
  const [active, setActive] = useState(false);
  const [capable, setCapable] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (photoOnly) return;
    setCapable(canUse3D());
  }, [photoOnly]);

  useEffect(() => {
    if (!capable) return;
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setActive(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [capable]);

  const show3d = capable && active;
  const fallbackSrc = journey ? "/services/nursing.jpg" : photos[0];

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`} aria-hidden={!fallbackAlt}>
      {/* Static photo fallback (underneath; fades once 3D textures are ready) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fallbackSrc}
        alt={fallbackAlt}
        className={`photo-warm absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          ready && show3d ? "opacity-0" : "opacity-100"
        }`}
        loading="lazy"
      />
      {show3d &&
        (journey ? (
          <JourneyScene
            progressRef={progressRef ?? fallbackProgress}
            onReady={() => setReady(true)}
          />
        ) : (
          <PhotoScene photos={photos} onReady={() => setReady(true)} />
        ))}
    </div>
  );
}
