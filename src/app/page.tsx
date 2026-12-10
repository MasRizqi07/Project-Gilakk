'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { HudNavbar } from '@/components/ui/HudNavbar';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Preloader } from '@/components/ui/Preloader';
import { ScrollSections } from '@/components/ui/ScrollSections';

const SceneCanvas = dynamic(
  () => import('@/components/canvas/SceneCanvas').then((mod) => mod.SceneCanvas),
  { ssr: false }
);

export default function Home() {
  useSmoothScroll();

  return (
    <div className="relative min-h-[100dvh] w-full bg-void overflow-x-clip">
      <Preloader />
      <CustomCursor />
      <HudNavbar />
      <SceneCanvas />

      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <ScrollSections />
      </main>

      <footer className="relative z-10 border-t border-parchment/15 bg-void/95 px-4 md:px-10 lg:px-14 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs text-ink-muted">
          <div>Built by LINXX_AVO // Reverend Insanity fan archive</div>
          <a
            href="#chapter-hero"
            onClick={(event) => {
              event.preventDefault();
              const el = document.getElementById('chapter-hero');
              if (el) {
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
              }
            }}
            className="min-h-[44px] px-3 inline-flex items-center rounded-[6px] text-parchment-muted hover:text-crimson-text transition-colors"
          >
            Return to Top
          </a>
        </div>
      </footer>
    </div>
  );
}
