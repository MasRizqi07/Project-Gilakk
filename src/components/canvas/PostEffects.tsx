'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useExperienceStore } from '@/store/useExperienceStore';

export function PostEffects({
  multisampling = 4,
  motionActive = true,
}: {
  multisampling?: number;
  motionActive?: boolean;
}) {
  const aberrationOffset = useMemo(() => new THREE.Vector2(0.0012, 0.0012), []);

  useFrame((_, delta) => {
    const { scrollVelocity } = useExperienceStore.getState();
    const step = Math.min(delta, 0.05);
    const velocityFactor = motionActive ? Math.min(Math.abs(scrollVelocity) * 0.0007, 0.012) : 0;
    const targetOffset = 0.0011 + velocityFactor;

    aberrationOffset.x = THREE.MathUtils.lerp(aberrationOffset.x, targetOffset, step * 8.0);
    aberrationOffset.y = THREE.MathUtils.lerp(aberrationOffset.y, targetOffset, step * 8.0);
  });

  return (
    <EffectComposer enableNormalPass={false} multisampling={multisampling}>
      <Bloom
        luminanceThreshold={1.08}
        luminanceSmoothing={0.2}
        intensity={0.78}
        mipmapBlur
      />
      <ChromaticAberration
        offset={aberrationOffset}
        radialModulation
        modulationOffset={0.3}
      />
      <Vignette
        eskil={false}
        offset={0.26}
        darkness={0.9}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise opacity={0.055} blendFunction={BlendFunction.OVERLAY} />
    </EffectComposer>
  );
}
