"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

const STOPS = [
  { image: "/services/hospital.jpg", x: -6.4 },
  { image: "/services/nursing.jpg", x: 0 },
  { image: "/services/physio.jpg", x: 6.4 },
] as const;

function StopFrame({ src, x, onReady }: { src: string; x: number; onReady?: () => void }) {
  const tex = useTexture(src);
  const fired = useRef(false);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    // cover fit like CSS object-cover, so portrait photos are not stretched
    const img = tex.image as { width: number; height: number } | undefined;
    if (img?.width && img?.height) {
      const imgAspect = img.width / img.height;
      const planeAspect = 2.7 / 2.02;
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
  }, [tex]);
  useEffect(() => {
    if (!fired.current) {
      fired.current = true;
      onReady?.();
    }
  }, [onReady]);

  return (
    <group position={[x, 0.55, 0]} rotation={[0, x === 0 ? 0 : x < 0 ? 0.3 : -0.3, 0]}>
      <mesh position={[0.07, -0.09, -0.04]}>
        <planeGeometry args={[2.9, 2.2]} />
        <meshBasicMaterial color="#10243C" transparent opacity={0.15} />
      </mesh>
      <mesh>
        <planeGeometry args={[2.9, 2.2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[2.7, 2.02]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* stop dot on the path */}
      <mesh position={[0, -1.55, -0.2]}>
        <sphereGeometry args={[0.16, 18, 14]} />
        <meshStandardMaterial color="#2E7D5B" roughness={0.6} />
      </mesh>
    </group>
  );
}

function CameraRig({
  progressRef,
  curve,
}: {
  progressRef: MutableRefObject<number>;
  curve: THREE.CatmullRomCurve3;
}) {
  const { camera } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    curve.getPointAt(t, target);
    camPos.set(target.x - 1.4, target.y + 2.2, target.z + 5.6);
    camera.position.lerp(camPos, 0.08);
    camera.lookAt(target.x, target.y + 0.5, target.z);
  });
  return null;
}

/**
 * Scroll-driven care journey with real photographs:
 * Hospital visit / Home nursing / Physiotherapy/recovery.
 * Progress is fed by GSAP ScrollTrigger in the parent via a shared ref.
 */
export default function JourneyScene({
  progressRef,
  onReady,
}: {
  progressRef: MutableRefObject<number>;
  onReady?: () => void;
}) {
  const readyFired = useRef(false);
  const handleReady = () => {
    if (!readyFired.current) {
      readyFired.current = true;
      onReady?.();
    }
  };

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7.2, 0, 0.4),
        new THREE.Vector3(-3.6, 0.15, -0.6),
        new THREE.Vector3(0, 0, 0.7),
        new THREE.Vector3(3.6, 0.15, -0.5),
        new THREE.Vector3(7.2, 0, 0.4),
      ]),
    [],
  );

  const tube = useMemo(() => new THREE.TubeGeometry(curve, 80, 0.07, 10, false), [curve]);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [-8, 2.6, 6.5], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[6, 9, 5]} intensity={1.1} color="#FFF1DC" />

      {/* ground wash */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 14]} />
        <meshStandardMaterial color="#F5F3EC" roughness={1} />
      </mesh>

      {/* path */}
      <mesh geometry={tube} position={[0, -1.05, 0]}>
        <meshStandardMaterial color="#2E7D5B" roughness={0.7} />
      </mesh>

      <Suspense fallback={null}>
        {STOPS.map((s) => (
          <StopFrame key={s.image} src={s.image} x={s.x} onReady={handleReady} />
        ))}
      </Suspense>

      <CameraRig progressRef={progressRef} curve={curve} />
    </Canvas>
  );
}
