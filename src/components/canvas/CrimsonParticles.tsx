'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useExperienceStore } from '@/store/useExperienceStore';

const emberVertexShader = /* glsl */ `
attribute float aSpeed;
attribute float aPhase;
attribute float aSize;

uniform float uTime;
uniform vec2 uMouse;
uniform float uPixelRatio;
uniform float uAudioEnergy;

varying float vAlpha;
varying float vHeat;

void main() {
  vec3 pos = position;

  // Wrap embers smoothly across vertical volume entirely on the GPU.
  float span = 7.6;
  float shiftedY = mod(pos.y + uTime * aSpeed + span * 0.5, span) - span * 0.5;
  pos.y = shiftedY;
  pos.x += sin(uTime * 0.75 + aPhase) * 0.22;

  vec2 cursorWorld = vec2(uMouse.x * 2.6, uMouse.y * 2.1);
  vec2 diff = pos.xy - cursorWorld;
  float dist = length(diff);
  if (dist < 1.35 && dist > 0.001) {
    float push = (1.35 - dist) * 0.38;
    pos.xy += normalize(diff) * push;
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float edgeFade = smoothstep(-3.8, -2.5, pos.y) * (1.0 - smoothstep(2.6, 3.8, pos.y));
  vAlpha = edgeFade * (0.55 + 0.35 * sin(uTime * 1.8 + aPhase));
  vHeat = 0.5 + 0.5 * sin(aPhase * 2.3 + uTime * 1.1);

  float audioScale = 1.0 + uAudioEnergy * 0.45;
  gl_PointSize = aSize * audioScale * uPixelRatio * (180.0 / max(1.0, -mvPosition.z));
}
`;

const emberFragmentShader = /* glsl */ `
varying float vAlpha;
varying float vHeat;

void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  if (dist > 0.5) discard;

  float core = smoothstep(0.5, 0.05, dist);
  vec3 deepCrimson = vec3(2.8, 0.14, 0.12);
  vec3 emberCore = vec3(4.2, 0.72, 0.35);
  vec3 color = mix(deepCrimson, emberCore, core * vHeat);

  gl_FragColor = vec4(color, core * vAlpha * 0.82);
}
`;

export function CrimsonParticles({
  count = 380,
  motionActive,
}: {
  count?: number;
  motionActive: boolean;
}) {
  const { gl } = useThree();
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const mouseTargetRef = useRef(new THREE.Vector2(0, 0));
  const simTimeRef = useRef(0);

  const [positions, speeds, phases, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const phs = new Float32Array(count);
    const sz = new Float32Array(count);

    // Deterministic LCG avoids hydration/purity lint issues while preserving organic spread.
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (rand() - 0.5) * 8.6;
      pos[i * 3 + 1] = (rand() - 0.5) * 7.6;
      pos[i * 3 + 2] = (rand() - 0.5) * 4.8 - 1.0;

      spd[i] = 0.18 + rand() * 0.36;
      phs[i] = rand() * Math.PI * 2;
      sz[i] = 0.045 + rand() * 0.055;
    }

    return [pos, spd, phs, sz];
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uAudioEnergy: { value: 0 },
    }),
    [gl]
  );

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const { targetMouse, audioEnergy } = useExperienceStore.getState();
    const step = Math.min(delta, 0.05);

    if (motionActive) {
      simTimeRef.current += step;
      mat.uniforms.uTime.value = simTimeRef.current;
      mouseTargetRef.current.set(targetMouse.x, targetMouse.y);
      (mat.uniforms.uMouse.value as THREE.Vector2).lerp(mouseTargetRef.current, step * 5.0);
      mat.uniforms.uAudioEnergy.value = THREE.MathUtils.lerp(
        mat.uniforms.uAudioEnergy.value as number,
        audioEnergy,
        step * 6.0
      );
    }
  });

  if (count <= 0) return null;

  return (
    <points renderOrder={3}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={emberVertexShader}
        fragmentShader={emberFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
