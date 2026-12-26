"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

interface Layout {
  position: Vec3;
  rotation: Vec3;
  width: number;
  height: number;
}

const LAYOUTS: Record<number, Layout[]> = {
  1: [{ position: [0, 0.1, 0.4], rotation: [0, -0.05, 0], width: 3.5, height: 2.62 }],
  2: [
    { position: [-1.95, 0.25, -0.5], rotation: [0, 0.34, 0], width: 2.75, height: 2.06 },
    { position: [1.95, -0.25, 0.5], rotation: [0, -0.34, 0], width: 2.75, height: 2.06 },
  ],
  3: [
    { position: [-3.0, 0.2, -1.0], rotation: [0, 0.46, 0], width: 2.45, height: 1.84 },
    { position: [0, 0.5, 0.8], rotation: [0, 0, 0], width: 3.0, height: 2.25 },
    { position: [3.0, 0.2, -1.0], rotation: [0, -0.46, 0], width: 2.45, height: 1.84 },
  ],
};

function PhotoFrame({
  src,
  layout,
  phase,
}: {
  src: string;
  layout: Layout;
  phase: number;
}) {
  const tex = useTexture(src);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    // cover fit like CSS object-cover, so portrait photos are not stretched
    const img = tex.image as { width: number; height: number } | undefined;
    if (img?.width && img?.height) {
      const imgAspect = img.width / img.height;
      const planeAspect = layout.width / layout.height;
      if (imgAspect > planeAspect) {
        const r = planeAspect / imgAspect;
        tex.repeat.set(r, 1);
        tex.offset.set((1 - r) / 2, 0);
      } else {
        const r = imgAspect / planeAspect;
        tex.repeat.set(1, r);
        tex.offset.set(0, (1 - r) / 2);
      }
      tex.needsUpdate = true;
    }
  }, [tex, layout.width, layout.height]);

  const ref = useRef<THREE.Group>(null);
  const baseY = layout.position[1];

  useFrame(({ clock }) => {
    if (!ref.current) return;
    // slow, calm drift, never a bounce
    ref.current.position.y = baseY + Math.sin(clock.getElapsedTime() * 0.45 + phase) * 0.07;
  });

  const pad = 0.09;
  return (
    <group ref={ref} position={layout.position} rotation={layout.rotation}>
      {/* soft cast shadow */}
      <mesh position={[0.08, -0.1, -0.04]}>
        <planeGeometry args={[layout.width + pad * 2, layout.height + pad * 2]} />
        <meshBasicMaterial color="#10243C" transparent opacity={0.16} />
      </mesh>
      {/* white frame */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[layout.width + pad * 2, layout.height + pad * 2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </mesh>
      {/* real photograph */}
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[layout.width, layout.height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Contents({
  photos,
  onReady,
}: {
  photos: string[];
  onReady?: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const fired = useRef(false);

  useEffect(() => {
    if (!fired.current) {
      fired.current = true;
      onReady?.();
    }
  }, [onReady]);

  useFrame((state) => {
    if (!group.current) return;
    const { x, y } = state.pointer;
    // gentle parallax only (a few degrees / centimetres of drift)
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.16, 2.2, 0.016);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.09, 2.2, 0.016);
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, x * 0.3, 2.2, 0.016);
  });

  const layouts = LAYOUTS[Math.min(Math.max(photos.length, 1), 3)];

  return (
    <group ref={group}>
      {photos.slice(0, 3).map((src, i) => (
        <PhotoFrame key={src} src={src} layout={layouts[i]} phase={i * 1.7} />
      ))}
    </group>
  );
}

/**
 * Real photographs as framed planes floating in 3D space.
 * Slow drift + pointer parallax. No primitive/cartoon models.
 */
export default function PhotoScene({
  photos,
  onReady,
}: {
  photos: string[];
  onReady?: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 8.2], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 6, 6]} intensity={1.1} color="#FFF1DC" />
      <Suspense fallback={null}>
        <Contents photos={photos} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
