'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { HudNavbar } from '@/components/ui/HudNavbar';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Preloader } from '@/components/ui/Preloader';
import { ScrollSections } from '@/components/ui/ScrollSections';

// Dynamic import SceneCanvas with ssr: false for WebGL compatibility
const SceneCanvas = dynamic(
  () => import('@/components/canvas/SceneCanvas').then((mod) => mod.SceneCanvas),
  { ssr: false }
);

export default function Home() {
  // Initialize Lenis smooth momentum scroll synced to GSAP ScrollTrigger
  useSmoothScroll();

  return (
    <main className="relative min-h-screen w-full bg-void overflow-x-hidden">
      {/* Cinematic Audio-Gated Preloader */}
      <Preloader />

      {/* Interactive Custom Crimson Ink Cursor */}
      <CustomCursor />

      {/* Cyber-Grunge Brutalist HUD */}
      <HudNavbar />

      {/* Fixed 3D WebGL Canvas Layer (Three.js / R3F) */}
      <SceneCanvas />

      {/* Multi-Section HTML Scrollytelling Overlay */}
      <ScrollSections />
    </main>
  );
}

