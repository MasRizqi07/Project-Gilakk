'use client';

import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useExperienceStore } from '@/store/useExperienceStore';

export function CameraRig() {
  const { camera } = useThree();
  const targetCamPos = useRef(new THREE.Vector3(0, 0, 4.4));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const { targetMouse, scrollProgress } = useExperienceStore.getState();

    // Multi-Chapter Cinematic Camera Choreography
    let scrollX = 0;
    let scrollY = 0;
    let scrollZ = 4.4;
    let lookAtY = 0;
    let tiltX = 0;

    if (scrollProgress <= 0.32) {
      // Chapter 01 -> 02: Dolly in & Pan Right (Shifts Fang Yuan to left, framing Lore panel on right)
      const t = Math.min(1, Math.max(0, scrollProgress / 0.32));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(0, 0.92, easeT);
      scrollY = THREE.MathUtils.lerp(0, 0.05, easeT);
      scrollZ = THREE.MathUtils.lerp(4.4, 3.4, easeT);
      lookAtY = THREE.MathUtils.lerp(0, 0.05, easeT);
    } else if (scrollProgress <= 0.68) {
      // Chapter 02 -> 03: Pan Left & Elevate (Showcase Sovereign Archive cards)
      const t = Math.min(1, Math.max(0, (scrollProgress - 0.32) / 0.36));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(0.92, -0.72, easeT);
      scrollY = THREE.MathUtils.lerp(0.05, 0.15, easeT);
      scrollZ = THREE.MathUtils.lerp(3.4, 3.85, easeT);
      lookAtY = THREE.MathUtils.lerp(0.05, 0.1, easeT);
    } else {
      // Chapter 03 -> 04: Elevate and pull back to frame Fang Yuan majestically above the altar card
      const t = Math.min(1, Math.max(0, (scrollProgress - 0.68) / 0.32));
      const easeT = t * t * (3 - 2 * t);
      scrollX = THREE.MathUtils.lerp(-0.72, 0, easeT);
      scrollY = THREE.MathUtils.lerp(0.15, 0.36, easeT);
      scrollZ = THREE.MathUtils.lerp(3.85, 4.55, easeT);
      lookAtY = THREE.MathUtils.lerp(0.1, 0.12, easeT);
      tiltX = THREE.MathUtils.lerp(0, -0.03, easeT);
    }

    // Interactive Mouse Parallax Offset
    const parallaxX = targetMouse.x * 0.28;
    const parallaxY = targetMouse.y * 0.2;

    targetCamPos.current.set(scrollX + parallaxX, scrollY + parallaxY, scrollZ);
    targetLookAt.current.set(scrollX * 0.35 + targetMouse.x * 0.1, lookAtY + targetMouse.y * 0.08, 0);

    // Smooth damped lerp for camera position
    camera.position.lerp(targetCamPos.current, delta * 3.5);

    // Look at target with subtle lead
    camera.lookAt(targetLookAt.current);

    // Add subtle camera tilt and roll
    camera.rotation.x += tiltX;
    camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, -targetMouse.x * 0.025, delta * 3.0);
  });

  return null;
}
