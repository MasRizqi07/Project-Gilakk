'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useExperienceStore } from '@/store/useExperienceStore';

export function CrimsonParticles({ count = 420 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate randomized positions, speeds, and scales
  const [positions, speeds, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const phs = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread across volume
      pos[i * 3 + 0] = (Math.random() - 0.5) * 8.5;     // X
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;     // Y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5.0 - 1.0; // Z

      spd[i] = 0.15 + Math.random() * 0.35;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return [pos, spd, phs];
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const { targetMouse } = useExperienceStore.getState();
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const array = posAttr.array as Float32Array;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      // Drift upwards
      array[idx + 1] += speeds[i] * delta;
      // Subtle sine wave wobble
      array[idx + 0] += Math.sin(time * 0.8 + phases[i]) * 0.003;

      // Mouse repulsion/influence
      const dx = array[idx + 0] - targetMouse.x * 2.5;
      const dy = array[idx + 1] - targetMouse.y * 2.0;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1.2) {
        const force = (1.2 - dist) * 0.02;
        array[idx + 0] += (dx / dist) * force;
        array[idx + 1] += (dy / dist) * force;
      }

      // Reset when particle drifts beyond top boundary
      if (array[idx + 1] > 3.8) {
        array[idx + 1] = -3.8;
        array[idx + 0] = (Math.random() - 0.5) * 8.5;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.038}
        color={new THREE.Color(4.5, 0.25, 0.2)}
        transparent
        opacity={0.78}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

