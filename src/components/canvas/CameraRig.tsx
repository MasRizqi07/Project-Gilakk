'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useExperienceStore } from '@/store/useExperienceStore';

export function CameraRig({ motionActive }: { motionActive: boolean }) {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 4.4));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const lastNudgeVersionRef = useRef(0);
  const lastResetVersionRef = useRef(0);

  const cameraMode = useExperienceStore((state) => state.cameraMode);
  const orbitNudge = useExperienceStore((state) => state.orbitNudge);
  const orbitResetVersion = useExperienceStore((state) => state.orbitResetVersion);

  useEffect(() => {
    if (orbitNudge.version === lastNudgeVersionRef.current) return;
    lastNudgeVersionRef.current = orbitNudge.version;

    const controls = controlsRef.current;
    if (!controls) return;

    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta = THREE.MathUtils.clamp(spherical.theta + orbitNudge.azimuth, -0.78, 0.78);
    spherical.phi = THREE.MathUtils.clamp(
      spherical.phi + orbitNudge.polar,
      Math.PI / 2 - 0.42,
      Math.PI / 2 + 0.42
    );
    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    invalidate();
  }, [orbitNudge, camera, invalidate]);

  useEffect(() => {
    if (orbitResetVersion === lastResetVersionRef.current) return;
    lastResetVersionRef.current = orbitResetVersion;

    camera.position.set(0, 0, 4.4);
    camera.rotation.set(0, 0, 0);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    invalidate();
  }, [orbitResetVersion, camera, invalidate]);

  useEffect(() => {
    if (cameraMode === 'orbit' && controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    invalidate();
  }, [cameraMode, invalidate]);

  useFrame((_, delta) => {
    const { targetMouse, scrollProgress, cameraMode: activeMode } = useExperienceStore.getState();
    const step = Math.min(delta, 0.05);

    if (activeMode === 'orbit') {
      controlsRef.current?.update();
      return;
    }

    let scrollX = 0;
    let scrollY = 0;
    let scrollZ = 4.4;
    let lookAtY = 0;
    let tiltX = 0;

    if (scrollProgress <= 0.32) {
      const t = Math.min(1, Math.max(0, scrollProgress / 0.32));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(0, 0.92, easeT);
      scrollY = THREE.MathUtils.lerp(0, 0.05, easeT);
      scrollZ = THREE.MathUtils.lerp(4.4, 3.4, easeT);
      lookAtY = THREE.MathUtils.lerp(0, 0.05, easeT);
    } else if (scrollProgress <= 0.68) {
      const t = Math.min(1, Math.max(0, (scrollProgress - 0.32) / 0.36));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(0.92, -0.72, easeT);
      scrollY = THREE.MathUtils.lerp(0.05, 0.15, easeT);
      scrollZ = THREE.MathUtils.lerp(3.4, 3.85, easeT);
      lookAtY = THREE.MathUtils.lerp(0.05, 0.1, easeT);
    } else {
      const t = Math.min(1, Math.max(0, (scrollProgress - 0.68) / 0.32));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(-0.72, 0, easeT);
      scrollY = THREE.MathUtils.lerp(0.15, 0.34, easeT);
      scrollZ = THREE.MathUtils.lerp(3.85, 4.5, easeT);
      lookAtY = THREE.MathUtils.lerp(0.1, 0.12, easeT);
      tiltX = THREE.MathUtils.lerp(0, -0.025, easeT);
    }

    const parallaxX = motionActive ? targetMouse.x * 0.26 : 0;
    const parallaxY = motionActive ? targetMouse.y * 0.18 : 0;

    targetCamPos.current.set(scrollX + parallaxX, scrollY + parallaxY, scrollZ);
    targetLookAt.current.set(
      scrollX * 0.35 + (motionActive ? targetMouse.x * 0.1 : 0),
      lookAtY + (motionActive ? targetMouse.y * 0.08 : 0),
      0
    );

    camera.position.lerp(targetCamPos.current, step * 3.5);
    camera.lookAt(targetLookAt.current);
    camera.rotation.x += tiltX;
    camera.rotation.z = THREE.MathUtils.lerp(
      camera.rotation.z,
      motionActive ? -targetMouse.x * 0.022 : 0,
      step * 3.0
    );
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={cameraMode === 'orbit'}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.55}
      zoomSpeed={0.65}
      minDistance={2.8}
      maxDistance={6.2}
      minAzimuthAngle={-0.78}
      maxAzimuthAngle={0.78}
      minPolarAngle={Math.PI / 2 - 0.42}
      maxPolarAngle={Math.PI / 2 + 0.42}
    />
  );
}
