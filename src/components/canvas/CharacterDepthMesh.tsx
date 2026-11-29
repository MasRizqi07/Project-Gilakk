'use client';

import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { depthParallaxVertexShader, depthParallaxFragmentShader } from '@/shaders/depthParallaxShader';
import { useExperienceStore } from '@/store/useExperienceStore';

interface CharacterDepthMeshProps {
  texturePath?: string;
  depthPath?: string;
  position?: [number, number, number];
  scale?: [number, number, number];
}

export function CharacterDepthMesh({
  texturePath = '/assets/character-hero.jpg',
  depthPath = '/assets/character-depth.png',
  position = [0, -0.1, 0],
  scale = [3.2, 3.2, 1],
}: CharacterDepthMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // Load textures
  const [texture, depthMap] = useTexture([texturePath, depthPath]);

  // Configure textures
  useMemo(() => {
    if (texture) {
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
    }
    if (depthMap) {
      depthMap.generateMipmaps = true;
      depthMap.minFilter = THREE.LinearMipmapLinearFilter;
      depthMap.magFilter = THREE.LinearFilter;
    }
  }, [texture, depthMap]);

  // Dynamic uniforms
  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uDepthMap: { value: depthMap },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uParallaxStrength: { value: 0.075 },
      uDappledLight: { value: 0.65 },
      uScrollProgress: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
    }),
    [texture, depthMap]
  );

  // Render loop animation & parallax sync
  useFrame((state, delta) => {
    if (!materialRef.current) return;

    const { targetMouse, scrollProgress } = useExperienceStore.getState();

    // Lerp mouse coordinates smoothly for cinematic weight
    uniforms.uMouse.value.lerp(new THREE.Vector2(targetMouse.x, targetMouse.y), delta * 4.5);
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uScrollProgress.value = scrollProgress;

    // Slight dynamic mesh tilt
    if (meshRef.current) {
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        targetMouse.x * 0.12,
        delta * 3.5
      );
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        -targetMouse.y * 0.08,
        delta * 3.5
      );
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale} renderOrder={2}>
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={depthParallaxVertexShader}
        fragmentShader={depthParallaxFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
      />
    </mesh>
  );
}

