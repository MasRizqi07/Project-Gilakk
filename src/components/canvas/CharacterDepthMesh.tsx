'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { depthParallaxVertexShader, depthParallaxFragmentShader } from '@/shaders/depthParallaxShader';
import { useExperienceStore } from '@/store/useExperienceStore';

interface CharacterDepthMeshProps {
  texturePath?: string;
  depthPath?: string;
  position?: [number, number, number];
  scale?: [number, number, number];
  motionActive: boolean;
}

export function CharacterDepthMesh({
  texturePath = '/assets/character-hero.jpg',
  depthPath = '/assets/character-depth.png',
  position = [0, -0.05, 0],
  scale = [3.6, 3.6, 1],
  motionActive,
}: CharacterDepthMeshProps) {
  const { invalidate } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);
  const mouseTargetRef = useRef(new THREE.Vector2(0, 0));

  const depthReliefEnabled = useExperienceStore((state) => state.depthReliefEnabled);

  const [texture, depthMap] = useTexture([texturePath, depthPath]);

  useEffect(() => {
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;

    depthMap.generateMipmaps = true;
    depthMap.minFilter = THREE.LinearMipmapLinearFilter;
    depthMap.magFilter = THREE.LinearFilter;
    depthMap.needsUpdate = true;
  }, [texture, depthMap]);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uDepthMap: { value: depthMap },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uParallaxStrength: { value: 0.075 },
      uDappledLight: { value: 0.65 },
      uScrollProgress: { value: 0 },
      uDepthEnabled: { value: 1 },
      uMotionScale: { value: 1 },
    }),
    [texture, depthMap]
  );

  // Force a single frame redraw when toggles change while frameloop is paused on demand.
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uDepthEnabled.value = depthReliefEnabled ? 1 : 0;
      materialRef.current.uniforms.uMotionScale.value = motionActive ? 1 : 0;
      invalidate();
    }
  }, [depthReliefEnabled, motionActive, invalidate]);

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const { targetMouse, scrollProgress, cameraMode, depthReliefEnabled: depthOn } =
      useExperienceStore.getState();

    const step = Math.min(delta, 0.05);
    const targetDepth = depthOn ? 1 : 0;
    const targetMotion = motionActive ? 1 : 0;

    mat.uniforms.uDepthEnabled.value = THREE.MathUtils.lerp(
      mat.uniforms.uDepthEnabled.value as number,
      targetDepth,
      step * 7.0
    );
    mat.uniforms.uMotionScale.value = THREE.MathUtils.lerp(
      mat.uniforms.uMotionScale.value as number,
      targetMotion,
      step * 7.0
    );

    if (motionActive) {
      mouseTargetRef.current.set(targetMouse.x, targetMouse.y);
      (mat.uniforms.uMouse.value as THREE.Vector2).lerp(mouseTargetRef.current, step * 4.5);
      mat.uniforms.uTime.value = state.clock.getElapsedTime();
    } else {
      mouseTargetRef.current.set(0, 0);
      (mat.uniforms.uMouse.value as THREE.Vector2).lerp(mouseTargetRef.current, step * 6.0);
    }

    mat.uniforms.uScrollProgress.value = scrollProgress;

    if (meshRef.current) {
      const tiltEnabled = motionActive && cameraMode === 'parallax' && depthOn;
      const targetRotY = tiltEnabled ? targetMouse.x * 0.11 : 0;
      const targetRotX = tiltEnabled ? -targetMouse.y * 0.075 : 0;
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, step * 3.5);
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, step * 3.5);
    }
  });

  return (
    <mesh ref={meshRef} position={position} scale={scale} renderOrder={2}>
      <planeGeometry ref={geometryRef} args={[1, 1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={depthParallaxVertexShader}
        fragmentShader={depthParallaxFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
