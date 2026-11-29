'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useExperienceStore } from '@/store/useExperienceStore';

function SacredGuRing({
  radius,
  thickness,
  speed,
  color,
  rotationAxis = 1,
}: {
  radius: number;
  thickness: number;
  speed: number;
  color: THREE.Color;
  rotationAxis?: number;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ringRef.current) return;
    const time = state.clock.getElapsedTime();
    ringRef.current.rotation.z = time * speed * rotationAxis;
  });

  return (
    <mesh ref={ringRef} renderOrder={1}>
      <ringGeometry args={[radius - thickness, radius + thickness, 64]} />
      <meshBasicMaterial
        color={color}
        wireframe={false}
        toneMapped={false}
        transparent
        opacity={0.35}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function DashedGuCircle({
  radius,
  speed,
  segments = 40,
}: {
  radius: number;
  speed: number;
  segments?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = -state.clock.getElapsedTime() * speed;
  });

  const dashes = React.useMemo(() => {
    const items = [];
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) {
      if (i % 2 === 0) continue;
      const angle = i * step;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      items.push({ x, y, rot: angle + Math.PI / 2 });
    }
    return items;
  }, [radius, segments]);

  return (
    <group ref={groupRef} renderOrder={1}>
      {dashes.map((d, i) => (
        <mesh key={i} position={[d.x, d.y, 0]} rotation={[0, 0, d.rot]}>
          <planeGeometry args={[0.09, 0.02]} />
          <meshBasicMaterial
            color={new THREE.Color(4.2, 0.15, 0.15)}
            toneMapped={false}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

export function KineticTypography3D() {
  const groupRef = useRef<THREE.Group>(null);
  const leftFlankRef = useRef<THREE.Group>(null);
  const rightFlankRef = useRef<THREE.Group>(null);
  const leftMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const rightMaterialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state, delta) => {
    const { targetMouse, scrollVelocity, scrollProgress } = useExperienceStore.getState();
    const time = state.clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetMouse.x * -0.22,
        delta * 3.0
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetMouse.y * -0.16,
        delta * 3.0
      );
    }

    // Dynamic scale pulse
    const breath = 1.0 + Math.sin(time * 0.9) * 0.02;
    const velocityFactor = Math.min(Math.abs(scrollVelocity) * 0.0015, 0.1);

    // Fade out flank lore pillars as user scrolls past Chapter 01
    const flankOpacity = Math.max(0, 0.45 * (1.0 - smoothstep(0.12, 0.28, scrollProgress)));

    if (leftFlankRef.current) {
      leftFlankRef.current.position.y = Math.sin(time * 0.7) * 0.08;
      leftFlankRef.current.scale.setScalar(breath + velocityFactor);
    }
    if (leftMaterialRef.current) {
      leftMaterialRef.current.opacity = flankOpacity;
    }

    if (rightFlankRef.current) {
      rightFlankRef.current.position.y = Math.cos(time * 0.65) * 0.08;
      rightFlankRef.current.scale.setScalar(breath + velocityFactor);
    }
    if (rightMaterialRef.current) {
      rightMaterialRef.current.opacity = flankOpacity;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -1.2]}>
      {/* ============================================================ */}
      {/* CELESTIAL GU HALO RINGS (Radius >= 2.45 to never cut face)   */}
      {/* ============================================================ */}
      <group position={[0, 0.1, 0]}>
        {/* Inner Halo Ring (Clears character silhouette completely) */}
        <SacredGuRing
          radius={2.48}
          thickness={0.015}
          speed={0.12}
          color={new THREE.Color(3.5, 0.15, 0.15)}
          rotationAxis={1}
        />

        {/* Dashed Celestial Astrolabe Ring */}
        <DashedGuCircle radius={2.78} speed={0.08} segments={48} />

        {/* Middle Gu Formation Ring */}
        <SacredGuRing
          radius={3.15}
          thickness={0.02}
          speed={0.16}
          color={new THREE.Color(4.0, 0.2, 0.18)}
          rotationAxis={-1}
        />

        {/* Outer Dashed Orbit */}
        <DashedGuCircle radius={3.55} speed={0.12} segments={60} />

        {/* Outermost Boundary Ring */}
        <SacredGuRing
          radius={3.95}
          thickness={0.012}
          speed={0.09}
          color={new THREE.Color(2.8, 0.12, 0.12)}
          rotationAxis={1}
        />

        {/* Orbiting Daoist Calligraphy Seals outside character silhouette */}
        <group rotation={[0, 0, Math.PI / 4]}>
          <Text
            position={[0, 2.62, 0]}
            fontSize={0.12}
            letterSpacing={0.25}
            color="#FF2222"
            anchorX="center"
            anchorY="middle"
          >
            古月方源 // 大愛仙尊
            <meshBasicMaterial
              color={new THREE.Color(3.8, 0.2, 0.2)}
              toneMapped={false}
              transparent
              opacity={0.65}
            />
          </Text>
          <Text
            position={[0, -2.62, 0]}
            fontSize={0.12}
            letterSpacing={0.25}
            color="#FF2222"
            anchorX="center"
            anchorY="middle"
          >
            九轉至尊 // 逆流溯光
            <meshBasicMaterial
              color={new THREE.Color(3.8, 0.2, 0.2)}
              toneMapped={false}
              transparent
              opacity={0.65}
            />
          </Text>
        </group>
      </group>

      {/* ============================================================ */}
      {/* WIDESCREEN LORE PILLARS (Pushed to X = +/-5.0 with auto-fade) */}
      {/* ============================================================ */}
      
      {/* Far Left Flank Pillar */}
      <group ref={leftFlankRef} position={[-5.0, 0, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        <Text
          fontSize={0.15}
          letterSpacing={0.35}
          color="#FF2222"
          anchorX="center"
          anchorY="middle"
        >
          FANG YUAN // GU DAO REN MO // RANK 9
          <meshBasicMaterial
            ref={leftMaterialRef}
            color={new THREE.Color(2.5, 0.15, 0.15)}
            toneMapped={false}
            transparent
            opacity={0.45}
          />
        </Text>
      </group>

      {/* Far Right Flank Pillar */}
      <group ref={rightFlankRef} position={[5.0, 0, 0.2]} rotation={[0, 0, -Math.PI / 2]}>
        <Text
          fontSize={0.15}
          letterSpacing={0.35}
          color="#FF2222"
          anchorX="center"
          anchorY="middle"
        >
          SOVEREIGN IMMORTAL APERTURE // CODEX 09
          <meshBasicMaterial
            ref={rightMaterialRef}
            color={new THREE.Color(2.5, 0.15, 0.15)}
            toneMapped={false}
            transparent
            opacity={0.45}
          />
        </Text>
      </group>
    </group>
  );
}

function smoothstep(min: number, max: number, value: number) {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}
