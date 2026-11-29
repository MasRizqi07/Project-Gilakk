'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useExperienceStore } from '@/store/useExperienceStore';

export function PostEffects({ multisampling = 4 }: { multisampling?: number }) {
  const aberrationOffset = useRef(new THREE.Vector2(0.0015, 0.0015));

  useFrame((_, delta) => {
    const { scrollVelocity } = useExperienceStore.getState();

    // Dynamically increase chromatic aberration based on scroll speed
    const velocityFactor = Math.min(Math.abs(scrollVelocity) * 0.0008, 0.015);
    const targetOffset = 0.0012 + velocityFactor;

    aberrationOffset.current.x = THREE.MathUtils.lerp(aberrationOffset.current.x, targetOffset, delta * 8.0);
    aberrationOffset.current.y = THREE.MathUtils.lerp(aberrationOffset.current.y, targetOffset, delta * 8.0);
  });

  return (
    <EffectComposer enableNormalPass={false} multisampling={multisampling}>
      {/* Selective Bloom targeting only HDR crimson elements */}
      <Bloom
        luminanceThreshold={0.88}
        luminanceSmoothing={0.15}
        intensity={1.2}
        mipmapBlur
      />

      {/* Dynamic Chromatic Aberration reactive to scroll velocity */}
      <ChromaticAberration
        offset={aberrationOffset.current}
        radialModulation={true}
        modulationOffset={0.3}
      />

      {/* Dark Vignette Framing */}
      <Vignette
        eskil={false}
        offset={0.25}
        darkness={0.92}
        blendFunction={BlendFunction.NORMAL}
      />

      {/* Analog Film Grain */}
      <Noise
        opacity={0.07}
        blendFunction={BlendFunction.OVERLAY}
      />
    </EffectComposer>
  );
}
