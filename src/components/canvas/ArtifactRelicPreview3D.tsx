'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { RelicGeometryKind } from '@/config/artifacts';
import { useExperienceStore } from '@/store/useExperienceStore';

function RelicSculpture({
  kind,
  yawOffset,
  motionActive,
}: {
  kind: RelicGeometryKind;
  yawOffset: number;
  motionActive: boolean;
}) {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(
    () => ({
      obsidian: new THREE.MeshStandardMaterial({
        color: '#343446',
        metalness: 0.62,
        roughness: 0.28,
      }),
      parchment: new THREE.MeshStandardMaterial({
        color: '#EAE6DF',
        metalness: 0.35,
        roughness: 0.32,
      }),
      vermilion: new THREE.MeshStandardMaterial({
        color: '#FF2A2A',
        emissive: '#AA1414',
        emissiveIntensity: 0.85,
        metalness: 0.45,
        roughness: 0.22,
      }),
      wire: new THREE.MeshBasicMaterial({
        color: '#FF4747',
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      materials.obsidian.dispose();
      materials.parchment.dispose();
      materials.vermilion.dispose();
      materials.wire.dispose();
    };
  }, [materials]);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y = yawOffset;
      invalidate();
    }
  }, [yawOffset, invalidate]);

  useFrame((state, delta) => {
    if (!groupRef.current || !motionActive) return;
    const step = Math.min(delta, 0.05);
    groupRef.current.rotation.y += step * 0.42;
    groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.06;

    if (innerRef.current) {
      innerRef.current.rotation.x += step * 0.55;
    }
    if (outerRef.current) {
      outerRef.current.rotation.z -= step * 0.32;
    }
  });

  if (kind === 'fetus') {
    return (
      <group ref={groupRef}>
        <mesh ref={innerRef} material={materials.obsidian}>
          <icosahedronGeometry args={[0.72, 1]} />
        </mesh>
        <mesh material={materials.wire} scale={1.16}>
          <icosahedronGeometry args={[0.78, 0]} />
        </mesh>
        <mesh ref={outerRef} material={materials.vermilion} rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[1.18, 0.032, 16, 64]} />
        </mesh>
        <mesh material={materials.parchment} rotation={[-Math.PI / 3, -0.4, 0]}>
          <torusGeometry args={[1.02, 0.02, 16, 64]} />
        </mesh>
      </group>
    );
  }

  if (kind === 'cicada') {
    return (
      <group ref={groupRef}>
        <mesh ref={innerRef} material={materials.obsidian} scale={[0.55, 1.05, 0.42]}>
          <octahedronGeometry args={[0.76, 1]} />
        </mesh>
        <mesh material={materials.vermilion} position={[-0.64, 0.14, -0.05]} rotation={[0.2, 0.3, 0.42]} scale={[0.85, 0.36, 0.08]}>
          <octahedronGeometry args={[0.72, 0]} />
        </mesh>
        <mesh material={materials.vermilion} position={[0.64, 0.14, -0.05]} rotation={[0.2, -0.3, -0.42]} scale={[0.85, 0.36, 0.08]}>
          <octahedronGeometry args={[0.72, 0]} />
        </mesh>
        <mesh ref={outerRef} material={materials.parchment} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.22, 0.024, 16, 72]} />
        </mesh>
      </group>
    );
  }

  if (kind === 'travel') {
    return (
      <group ref={groupRef}>
        <mesh ref={innerRef} material={materials.vermilion}>
          <octahedronGeometry args={[0.45, 0]} />
        </mesh>
        <mesh ref={outerRef} material={materials.parchment} rotation={[0.35, 0.4, 0]}>
          <torusGeometry args={[0.92, 0.035, 16, 64]} />
        </mesh>
        <mesh material={materials.obsidian} rotation={[Math.PI / 2 - 0.25, -0.35, 0]}>
          <torusGeometry args={[1.16, 0.04, 16, 64]} />
        </mesh>
        <mesh material={materials.wire} rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <torusGeometry args={[0.68, 0.018, 12, 48]} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      <mesh ref={innerRef} material={materials.obsidian} scale={[0.95, 1.2, 0.45]}>
        <dodecahedronGeometry args={[0.74, 0]} />
      </mesh>
      <mesh material={materials.parchment} position={[0, 0.1, 0.28]} scale={[0.66, 0.85, 0.16]}>
        <octahedronGeometry args={[0.68, 0]} />
      </mesh>
      <mesh ref={outerRef} material={materials.vermilion} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[1.12, 0.026, 16, 64]} />
      </mesh>
    </group>
  );
}

export function ArtifactRelicPreview3D({
  kind,
  name,
}: {
  kind: RelicGeometryKind;
  name: string;
}) {
  const [yawOffset, setYawOffset] = useState(0);
  const webglStatus = useExperienceStore((state) => state.webglStatus);
  const motionPaused = useExperienceStore((state) => state.motionPaused);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionActive = !motionPaused && !reducedMotion;

  if (webglStatus === 'fallback' || webglStatus === 'error') {
    return (
      <div className="relative flex flex-col items-center justify-center w-full aspect-[16/10] rounded-[6px] border border-parchment/15 bg-void p-4 text-center">
        <svg viewBox="0 0 80 80" className="w-16 h-16 mb-3 text-crimson-text" fill="none" aria-hidden="true">
          <polygon points="40,8 66,24 66,56 40,72 14,56 14,24" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="14" stroke="#EAE6DF" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="4" fill="#FF2A2A" />
        </svg>
        <span className="font-mono text-xs text-ink-muted">
          2D archival crest for {name} (WebGL unavailable)
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[16/10] rounded-[6px] border border-parchment/15 bg-void overflow-hidden">
      <Canvas
        camera={{ position: [0, 0.15, 3.3], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={motionActive ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
      >
        <color attach="background" args={['#0E0E14']} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 4, 4]} intensity={1.35} color="#F4EFE6" />
        <directionalLight position={[-3.5, 2.5, -2.5]} intensity={1.15} color="#EAE6DF" />
        <pointLight position={[-2.2, -1.2, 2.6]} intensity={5.2} color="#FF3333" />
        <RelicSculpture kind={kind} yawOffset={yawOffset} motionActive={motionActive} />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.7}
        />
      </Canvas>

      {/* Single-pointer / keyboard rotation buttons provide a WCAG 2.5.7 alternative to drag orbit. */}
      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setYawOffset((prev) => prev - 0.55)}
          aria-label={`Rotate ${name} left`}
          className="min-w-[44px] min-h-[44px] px-2.5 rounded-[6px] border border-parchment/20 bg-obsidian-800/95 text-parchment font-mono text-xs hover:border-crimson-text hover:text-crimson-text transition-colors"
        >
          -45°
        </button>
        <button
          type="button"
          onClick={() => setYawOffset(0)}
          aria-label={`Reset ${name} rotation`}
          className="min-w-[44px] min-h-[44px] px-2.5 rounded-[6px] border border-parchment/20 bg-obsidian-800/95 text-parchment-muted font-mono text-xs hover:border-crimson-text hover:text-parchment transition-colors"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => setYawOffset((prev) => prev + 0.55)}
          aria-label={`Rotate ${name} right`}
          className="min-w-[44px] min-h-[44px] px-2.5 rounded-[6px] border border-parchment/20 bg-obsidian-800/95 text-parchment font-mono text-xs hover:border-crimson-text hover:text-crimson-text transition-colors"
        >
          +45°
        </button>
      </div>
    </div>
  );
}
