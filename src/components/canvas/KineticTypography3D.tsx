'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useExperienceStore } from '@/store/useExperienceStore';

interface RingProps {
  radius: number;
  thickness: number;
  speed: number;
  color: THREE.Color;
  rotationAxis?: number;
  motionActive: boolean;
}

function SacredGuRing({
  radius,
  thickness,
  speed,
  color,
  rotationAxis = 1,
  motionActive,
}: RingProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const geometryRef = useRef<THREE.RingGeometry>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    if (!ringRef.current || !motionActive) return;
    ringRef.current.rotation.z += Math.min(delta, 0.05) * speed * rotationAxis;
  });

  return (
    <mesh ref={ringRef} renderOrder={1}>
      <ringGeometry ref={geometryRef} args={[radius - thickness, radius + thickness, 72]} />
      <meshBasicMaterial
        ref={materialRef}
        color={color}
        toneMapped={false}
        transparent
        opacity={0.34}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function DashedGuCircle({
  radius,
  speed,
  segments = 48,
  color,
  motionActive,
}: {
  radius: number;
  speed: number;
  segments?: number;
  color: THREE.Color;
  motionActive: boolean;
}) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  const dashCount = Math.floor(segments / 2);

  useEffect(() => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const step = (Math.PI * 2) / segments;
    let instanceIndex = 0;

    for (let i = 0; i < segments; i++) {
      if (i % 2 === 0) continue;
      const angle = i * step;
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      dummy.rotation.set(0, 0, angle + Math.PI / 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(instanceIndex, dummy.matrix);
      instanceIndex += 1;
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [radius, segments]);

  useEffect(() => {
    const geometry = geometryRef.current;
    const material = materialRef.current;
    return () => {
      geometry?.dispose();
      material?.dispose();
    };
  }, []);

  useFrame((_, delta) => {
    if (!instancedRef.current || !motionActive) return;
    instancedRef.current.rotation.z -= Math.min(delta, 0.05) * speed;
  });

  return (
    <instancedMesh ref={instancedRef} args={[undefined, undefined, dashCount]} renderOrder={1}>
      <planeGeometry ref={geometryRef} args={[0.09, 0.02]} />
      <meshBasicMaterial
        ref={materialRef}
        color={color}
        toneMapped={false}
        transparent
        opacity={0.52}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

export function KineticTypography3D({ motionActive }: { motionActive: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const formationRef = useRef<THREE.Group>(null);
  const leftFlankRef = useRef<THREE.Group>(null);
  const rightFlankRef = useRef<THREE.Group>(null);
  const leftMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const rightMaterialRef = useRef<THREE.MeshBasicMaterial>(null);

  const colors = useMemo(
    () => ({
      innerRing: new THREE.Color(3.3, 0.16, 0.16),
      midRing: new THREE.Color(3.8, 0.2, 0.18),
      outerRing: new THREE.Color(2.6, 0.14, 0.14),
      dash: new THREE.Color(4.0, 0.18, 0.16),
      seal: new THREE.Color(3.5, 0.22, 0.2),
      flank: new THREE.Color(2.4, 0.16, 0.16),
    }),
    []
  );

  useFrame((state, delta) => {
    const { targetMouse, scrollVelocity, scrollProgress, audioEnergy, cameraMode } =
      useExperienceStore.getState();
    const step = Math.min(delta, 0.05);
    const time = state.clock.getElapsedTime();

    if (groupRef.current) {
      const parallaxActive = motionActive && cameraMode === 'parallax';
      const targetX = parallaxActive ? targetMouse.x * -0.22 : 0;
      const targetY = parallaxActive ? targetMouse.y * -0.15 : 0;
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, step * 3.0);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, step * 3.0);
    }

    if (formationRef.current) {
      // Morph formation tilt and scale subtly across the 4 narrative chapters.
      const chapterTiltY =
        scrollProgress < 0.32
          ? THREE.MathUtils.lerp(0, -0.22, scrollProgress / 0.32)
          : scrollProgress < 0.68
            ? THREE.MathUtils.lerp(-0.22, 0.18, (scrollProgress - 0.32) / 0.36)
            : THREE.MathUtils.lerp(0.18, 0, (scrollProgress - 0.68) / 0.32);

      const chapterScale = 1.0 + smoothstep(0.32, 0.68, scrollProgress) * 0.12 - smoothstep(0.7, 1.0, scrollProgress) * 0.08;
      const audioBoost = motionActive ? audioEnergy * 0.055 : 0;

      formationRef.current.rotation.y = THREE.MathUtils.lerp(
        formationRef.current.rotation.y,
        chapterTiltY,
        step * 3.2
      );
      const nextScale = THREE.MathUtils.lerp(
        formationRef.current.scale.x,
        chapterScale + audioBoost,
        step * 4.5
      );
      formationRef.current.scale.setScalar(nextScale);
    }

    const breath = motionActive ? 1.0 + Math.sin(time * 0.9) * 0.018 : 1.0;
    const velocityFactor = motionActive ? Math.min(Math.abs(scrollVelocity) * 0.0012, 0.08) : 0;
    const flankOpacity = Math.max(0, 0.44 * (1.0 - smoothstep(0.12, 0.28, scrollProgress)));

    if (leftFlankRef.current) {
      leftFlankRef.current.position.y = motionActive ? Math.sin(time * 0.7) * 0.07 : 0;
      leftFlankRef.current.scale.setScalar(breath + velocityFactor);
    }
    if (leftMaterialRef.current) {
      leftMaterialRef.current.opacity = flankOpacity;
    }

    if (rightFlankRef.current) {
      rightFlankRef.current.position.y = motionActive ? Math.cos(time * 0.65) * 0.07 : 0;
      rightFlankRef.current.scale.setScalar(breath + velocityFactor);
    }
    if (rightMaterialRef.current) {
      rightMaterialRef.current.opacity = flankOpacity;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -1.25]}>
      <group ref={formationRef} position={[0, 0.1, 0]}>
        {/* Keep inner radius >= 2.48 so rings frame the portrait cleanly without crossing the face. */}
        <SacredGuRing
          radius={2.48}
          thickness={0.015}
          speed={0.12}
          color={colors.innerRing}
          rotationAxis={1}
          motionActive={motionActive}
        />
        <DashedGuCircle
          radius={2.78}
          speed={0.08}
          segments={48}
          color={colors.dash}
          motionActive={motionActive}
        />
        <SacredGuRing
          radius={3.15}
          thickness={0.02}
          speed={0.15}
          color={colors.midRing}
          rotationAxis={-1}
          motionActive={motionActive}
        />
        <DashedGuCircle
          radius={3.55}
          speed={0.11}
          segments={60}
          color={colors.dash}
          motionActive={motionActive}
        />
        <SacredGuRing
          radius={3.95}
          thickness={0.012}
          speed={0.08}
          color={colors.outerRing}
          rotationAxis={1}
          motionActive={motionActive}
        />

        <group rotation={[0, 0, Math.PI / 4]}>
          <Text
            position={[0, 2.62, 0]}
            fontSize={0.12}
            letterSpacing={0.22}
            color="#FF3333"
            anchorX="center"
            anchorY="middle"
          >
            古月方源 // 大愛仙尊
            <meshBasicMaterial color={colors.seal} toneMapped={false} transparent opacity={0.65} />
          </Text>
          <Text
            position={[0, -2.62, 0]}
            fontSize={0.12}
            letterSpacing={0.22}
            color="#FF3333"
            anchorX="center"
            anchorY="middle"
          >
            九轉至尊 // 逆流溯光
            <meshBasicMaterial color={colors.seal} toneMapped={false} transparent opacity={0.65} />
          </Text>
        </group>
      </group>

      <group ref={leftFlankRef} position={[-5.0, 0, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        <Text
          fontSize={0.14}
          letterSpacing={0.28}
          color="#FF3333"
          anchorX="center"
          anchorY="middle"
        >
          FANG YUAN // GU DAO REN MO // RANK 9
          <meshBasicMaterial
            ref={leftMaterialRef}
            color={colors.flank}
            toneMapped={false}
            transparent
            opacity={0.44}
          />
        </Text>
      </group>

      <group ref={rightFlankRef} position={[5.0, 0, 0.2]} rotation={[0, 0, -Math.PI / 2]}>
        <Text
          fontSize={0.14}
          letterSpacing={0.28}
          color="#FF3333"
          anchorX="center"
          anchorY="middle"
        >
          SOVEREIGN IMMORTAL APERTURE // CODEX 09
          <meshBasicMaterial
            ref={rightMaterialRef}
            color={colors.flank}
            toneMapped={false}
            transparent
            opacity={0.44}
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
