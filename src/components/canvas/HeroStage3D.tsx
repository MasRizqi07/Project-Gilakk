'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { CharacterDepthMesh } from './CharacterDepthMesh';
import { KineticTypography3D } from './KineticTypography3D';
import { CrimsonParticles } from './CrimsonParticles';
import { useExperienceStore } from '@/store/useExperienceStore';

function ManuscriptBackground({ motionActive }: { motionActive: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const texture = useTexture('/assets/manuscript-bg.jpg');

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current || !motionActive) return;
    const { targetMouse, cameraMode } = useExperienceStore.getState();
    const step = Math.min(delta, 0.05);

    const targetX = cameraMode === 'parallax' ? targetMouse.x * -0.12 : 0;
    const targetY = cameraMode === 'parallax' ? targetMouse.y * -0.08 : 0;

    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, step * 2.0);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, step * 2.0);
    meshRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 0.25) * 0.004;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -4.5]} scale={[16.0, 9.6, 1]}>
      <planeGeometry ref={geometryRef} args={[1, 1, 24, 24]} />
      <meshStandardMaterial
        ref={materialRef}
        map={texture}
        roughness={0.92}
        metalness={0.02}
        color="#827D75"
      />
    </mesh>
  );
}

function CursorPointLight({ motionActive }: { motionActive: boolean }) {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!lightRef.current) return;
    const { targetMouse, audioEnergy } = useExperienceStore.getState();
    const step = Math.min(delta, 0.05);

    const targetX = motionActive ? targetMouse.x * 2.8 : 0;
    const targetY = motionActive ? targetMouse.y * 2.2 : 0;

    lightRef.current.position.x = THREE.MathUtils.lerp(lightRef.current.position.x, targetX, step * 6.0);
    lightRef.current.position.y = THREE.MathUtils.lerp(lightRef.current.position.y, targetY, step * 6.0);
    lightRef.current.intensity = 7.2 + (motionActive ? audioEnergy * 2.4 : 0);
  });

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, 1.3]}
      color="#FF3333"
      intensity={7.2}
      distance={5.6}
      decay={2.0}
    />
  );
}

export function HeroStage3D({
  particleCount = 380,
  motionActive = true,
}: {
  particleCount?: number;
  motionActive?: boolean;
}) {
  return (
    <group>
      <ambientLight intensity={0.44} />
      <directionalLight position={[2, 3, 4]} intensity={0.78} color="#FFF8F0" />
      <directionalLight position={[-3, -1, 2]} intensity={0.28} color="#FF4747" />
      <CursorPointLight motionActive={motionActive} />

      <ManuscriptBackground motionActive={motionActive} />
      <KineticTypography3D motionActive={motionActive} />
      <CrimsonParticles count={particleCount} motionActive={motionActive} />
      <CharacterDepthMesh
        texturePath="/assets/character-hero.jpg"
        depthPath="/assets/character-depth.png"
        position={[0, -0.05, 0]}
        scale={[3.6, 3.6, 1]}
        motionActive={motionActive}
      />
    </group>
  );
}
