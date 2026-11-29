'use client';

import React, { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { HeroStage3D } from './HeroStage3D';
import { CameraRig } from './CameraRig';
import { PostEffects } from './PostEffects';
import { useExperienceStore } from '@/store/useExperienceStore';
import { getBrowserCapabilities } from '@/lib/browserCapabilities';
import { getRenderingProfile } from '@/config/renderingProfile';

function MouseTracker() {
  const setTargetMouse = useExperienceStore((state) => state.setTargetMouse);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1.0 .. 1.0
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      setTargetMouse(x, y);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const x = (touch.clientX / window.innerWidth) * 2 - 1;
        const y = -(touch.clientY / window.innerHeight) * 2 + 1;
        setTargetMouse(x, y);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [setTargetMouse]);

  return null;
}

export function SceneCanvas() {
  const profile = useMemo(
    () => getRenderingProfile(getBrowserCapabilities()),
    []
  );

  if (!profile.enablePostEffects && !profile.enableBreathingMotion && profile.particleCount === 0) {
    return (
      <div className="fixed inset-0 z-0 w-full h-full bg-[radial-gradient(circle_at_center,#241013_0%,#08080A_68%)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,26,26,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,26,26,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute inset-0 grid place-items-center text-center">
          <span className="font-mono text-xs tracking-widest text-crimson">
            3D ENGINE UNAVAILABLE // HTML EXPERIENCE ACTIVE
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-[#08080A] overflow-hidden pointer-events-none">
      <MouseTracker />
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 45 }}
        dpr={profile.dpr}
        fallback={
          <div className="absolute inset-0 grid place-items-center text-center text-parchment">
            <span className="font-mono text-xs tracking-widest text-crimson">
              3D ENGINE UNAVAILABLE // HTML EXPERIENCE ACTIVE
            </span>
          </div>
        }
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
        }}
      >
        <color attach="background" args={['#08080A']} />
        <CameraRig />
        <Suspense fallback={null}>
          <HeroStage3D particleCount={profile.particleCount} />
          {profile.enablePostEffects && <PostEffects multisampling={profile.multisampling} />}
        </Suspense>
      </Canvas>
    </div>
  );
}

