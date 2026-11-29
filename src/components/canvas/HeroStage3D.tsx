'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { CharacterDepthMesh } from './CharacterDepthMesh';
import { KineticTypography3D } from './KineticTypography3D';
import { CrimsonParticles } from './CrimsonParticles';
import { useExperienceStore } from '@/store/useExperienceStore';

function ManuscriptBackground() {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture('/assets/manuscript-bg.jpg');

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const { targetMouse } = useExperienceStore.getState();

    // Deep background shifts very slowly with subtle parallax
    meshRef.current.position.x = THREE.MathUtils.lerp(
      meshRef.current.position.x,
      targetMouse.x * -0.12,
      delta * 2.0
    );
    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      targetMouse.y * -0.08,
      delta * 2.0
    );

    // Subtle gentle wave distortion
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.z = Math.sin(time * 0.25) * 0.004;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -4.5]} scale={[16.0, 9.6, 1]}>
      <planeGeometry args={[1, 1, 32, 32]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.92}
        metalness={0.02}
        color="#8E8A82"
      />
    </mesh>
  );
}

function CursorPointLight() {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!lightRef.current) return;
    const { targetMouse } = useExperienceStore.getState();

    // Smoothly track mouse coordinates in 3D space
    lightRef.current.position.x = THREE.MathUtils.lerp(
      lightRef.current.position.x,
      targetMouse.x * 2.8,
      delta * 6.0
    );
    lightRef.current.position.y = THREE.MathUtils.lerp(
      lightRef.current.position.y,
      targetMouse.y * 2.2,
      delta * 6.0
    );
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, 1.2]}
      color="#FF3333"
      intensity={7.5}
      distance={5.2}
      decay={2.0}
    />
  );
}

export function HeroStage3D({ particleCount = 380 }: { particleCount?: number }) {
  return (
    <group>
      {/* Dynamic Lighting Setup */}
      <ambientLight intensity={0.42} />
      <directionalLight position={[2, 3, 4]} intensity={0.75} color="#FFF8F0" />
      <CursorPointLight />

      {/* Layer 1: Widescreen Manuscript Background (Z = -4.5) */}
      <ManuscriptBackground />

      {/* Layer 2: 3D Sacred Gu Array Rings & Flank Pillars (Z = -2.2) */}
      <KineticTypography3D />

      {/* Atmospheric Crimson Ember/Ink Particles (Volume Z = -3 to 2) */}
      <CrimsonParticles count={particleCount} />

      {/* Layer 3: 2.5D Volumetric Character Depth Mesh (Z = 0) with Seamless 4-Edge Vignette */}
      <CharacterDepthMesh
        texturePath="/assets/character-hero.jpg"
        depthPath="/assets/character-depth.png"
        position={[0, -0.05, 0]}
        scale={[3.6, 3.6, 1]}
      />
    </group>
  );
}
