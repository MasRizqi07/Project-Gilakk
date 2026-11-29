'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Feather,
  X,
  Activity,
} from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';
import { ARTIFACTS, type Artifact } from '@/config/artifacts';

function TiltCard({
  artifact,
  idx,
  onSelect,
}: {
  artifact: Artifact;
  idx: number;
  onSelect: (art: Artifact) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -12;
    const rotY = ((x - centerX) / centerX) * 12;

    setTilt({ x: rotX, y: rotY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(artifact)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(artifact);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${artifact.name}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.15s ease-out, border-color 0.3s, box-shadow 0.3s',
      }}
      className="group relative rounded-xl border border-zinc-800 bg-obsidian-900/90 p-6 backdrop-blur-xl hover:border-crimson hover:shadow-[0_0_35px_rgba(255,26,26,0.3)] cursor-pointer"
    >
      {/* Cyber Glowing Corner Brackets */}
      <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-crimson/50 group-hover:border-crimson transition-colors" />
      <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-crimson/50 group-hover:border-crimson transition-colors" />
      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-crimson/50 group-hover:border-crimson transition-colors" />
      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-crimson/50 group-hover:border-crimson transition-colors" />

      {/* Header telemetry */}
      <div className="flex items-center justify-between text-[10px] font-mono text-crimson mb-3">
        <span>{artifact.rank}</span>
        <span className="opacity-50 group-hover:opacity-100 font-bold">0{idx + 1}</span>
      </div>

      <div className="flex items-baseline space-x-2 mb-2">
        <h3 className="font-serif text-xl font-bold text-parchment group-hover:text-crimson transition-colors">
          {artifact.name}
        </h3>
        <span className="font-serif text-xs text-crimson/70">{artifact.chinese}</span>
      </div>

      <p className="font-mono text-xs text-zinc-400 leading-relaxed mb-6">
        {artifact.desc}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-zinc-800/80 text-[10px] font-mono text-zinc-500 group-hover:text-parchment transition-colors">
        <span>{artifact.stat}</span>
        <span className="text-crimson group-hover:translate-x-1 transition-transform font-bold">
          INSPECT [→]
        </span>
      </div>
    </div>
  );
}

export function ScrollSections() {
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const scrollProgress = useExperienceStore((state) => state.scrollProgress);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!selectedArtifact) return;

    lastFocusedElementRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedArtifact(null);
        return;
      }

      if (event.key !== 'Tab') return;

      const modal = closeButtonRef.current?.closest('[role="dialog"]');
      if (!modal) return;
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')
      ).filter((element) => !element.hasAttribute('disabled'));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      lastFocusedElementRef.current?.focus();
    };
  }, [selectedArtifact]);

  return (
    <div className="relative z-10 w-full text-parchment">
      {/* ============================================================ */}
      {/* CONTEXT-AWARE LEFT FLANK TELEMETRY (Only in 01. STAGE)       */}
      {/* ============================================================ */}
      <div
        className={`fixed left-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3.5 z-30 pointer-events-none select-none transition-all duration-500 ease-out ${
          scrollProgress > 0.16
            ? 'opacity-0 -translate-x-12 pointer-events-none'
            : 'opacity-100 translate-x-0'
        }`}
      >
        {/* Status Badge */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded border border-crimson/30 bg-obsidian-900/85 backdrop-blur-md">
          <Activity className="w-3 h-3 text-crimson animate-pulse" />
          <span className="font-mono text-[9px] font-bold text-crimson tracking-widest uppercase">
            SYS // 2.5D DEPTH ACTIVE
          </span>
        </div>

        {/* Live Shader Uniform Readouts */}
        <div className="p-3 rounded border border-zinc-800/80 bg-obsidian-900/75 backdrop-blur-md font-mono text-[9px] text-zinc-400 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-500">PARALLAX GAIN:</span>
            <span className="text-crimson font-bold">+0.075</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-500">DOF FOCUS:</span>
            <span className="text-parchment">F/1.4 Z:0</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-500">BLOOM GAIN:</span>
            <span className="text-crimson">HDR 1.2x</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-zinc-500">CANVAS DPR:</span>
            <span className="text-parchment">2.0 HiDPI</span>
          </div>
        </div>

        {/* Vertical Progress Ruler */}
        <div className="flex items-center space-x-2 pl-2">
          <div className="w-[1px] h-20 bg-zinc-800 relative">
            <div
              className="w-[2px] -left-[0.5px] bg-crimson absolute shadow-[0_0_6px_#FF1A1A] transition-all duration-75"
              style={{
                top: `${scrollProgress * 100}%`,
                height: '8px',
              }}
            />
          </div>
          <span className="font-mono text-[9px] text-zinc-500">
            {(scrollProgress * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* CHAPTER 01: HERO STAGE (Center Face 100% Clean)              */}
      {/* ============================================================ */}
      <section id="chapter-hero" className="min-h-screen flex flex-col justify-between pointer-events-none">
        {/* Top Spacer */}
        <div />

        {/* Center area is intentionally EMPTY so Fang Yuan's face & chest are completely unobstructed! */}
        <div />

        {/* Bottom Hero HUD with Dark Gradient Backdrop */}
        <div className="w-full bg-gradient-to-t from-black/95 via-black/50 to-transparent pt-16 pb-8 px-8 md:px-16 pointer-events-auto">
          <div className="flex flex-col md:flex-row items-center justify-between border-t border-crimson/20 pt-4">
            <div className="font-mono text-xs text-zinc-300 tracking-wider mb-3 md:mb-0 drop-shadow-md">
              [ MOUSE MOVE TO PARALLAX 3D RELIEF // SCROLL TO DIVE DEEPER ]
            </div>
            <div className="flex items-center space-x-2 font-mono text-xs text-crimson animate-bounce drop-shadow-[0_0_8px_#FF1A1A]">
              <span>EXPLORE CODEX</span>
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAPTER 02: THE MANUSCRIPT LORE (Framed on the Right Side)   */}
      {/* ============================================================ */}
      <section
        id="chapter-manuscript"
        className="min-h-screen flex items-center justify-end px-6 md:px-16 py-20 pointer-events-auto"
      >
        <div className="max-w-2xl w-full rounded-2xl border border-crimson/35 bg-obsidian-900/85 backdrop-blur-2xl p-8 md:p-12 shadow-[0_0_60px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between border-b border-crimson/20 pb-4 mb-6">
            <div className="flex items-center space-x-3">
              <Feather className="w-5 h-5 text-crimson" />
              <span className="font-mono text-xs tracking-widest uppercase text-crimson font-bold">
                CHAPTER 02 // THE MANUSCRIPT OF INSANITY
              </span>
            </div>
            <span className="font-mono text-xs text-zinc-500">CODEX: LINXX_AVO</span>
          </div>

          <h2 className="font-serif text-2xl md:text-4xl font-bold tracking-tight text-parchment mb-6 leading-snug">
            &ldquo;One step onto the demonic path, ten thousand years of cold solitude.&rdquo;
          </h2>

          <p className="font-mono text-xs md:text-sm text-zinc-300 leading-relaxed mb-6">
            Fang Yuan walks a path without regrets. In a brutal world ruled by Heaven&apos;s Will and venerated immortals, 
            perseverance is not merely a virtue—it is an iron blade forged in blood and calculated sacrifice. 
            This WebGL experience captures the solemnity of the sovereign path: where ancient cursive manuscripts collide with 
            hyper-distressed modern brutalist typography.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-crimson/20">
            <div className="p-3.5 rounded border border-zinc-800 bg-obsidian-800/60">
              <div className="font-mono text-[10px] text-crimson font-bold mb-1">01. PERSEVERANCE</div>
              <div className="font-mono text-[11px] text-zinc-400">Never swaying despite calamity, exile, or hatred.</div>
            </div>
            <div className="p-3.5 rounded border border-zinc-800 bg-obsidian-800/60">
              <div className="font-mono text-[10px] text-crimson font-bold mb-1">02. ETERNAL LIFE</div>
              <div className="font-mono text-[11px] text-zinc-400">The sole objective worth pursuing, transcending mortality.</div>
            </div>
            <div className="p-3.5 rounded border border-zinc-800 bg-obsidian-800/60">
              <div className="font-mono text-[10px] text-crimson font-bold mb-1">03. ZERO COMPROMISE</div>
              <div className="font-mono text-[11px] text-zinc-400">Every resource and foe is a stepping stone.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAPTER 03: THE SOVEREIGN ARCHIVE (Backdrop Protected Header) */}
      {/* ============================================================ */}
      <section
        id="chapter-archive"
        className="min-h-screen flex flex-col justify-center px-6 md:px-16 py-24 pointer-events-auto"
      >
        <div className="max-w-6xl w-full mx-auto">
          {/* Protected Radial Dark Backdrop for Header */}
          <div className="bg-gradient-to-r from-black/90 via-black/75 to-transparent backdrop-blur-xl p-8 rounded-2xl border-l-4 border-crimson mb-10 shadow-[0_0_50px_rgba(0,0,0,0.85)]">
            <div className="flex flex-col md:flex-row md:items-end justify-between">
              <div>
                <div className="flex items-center space-x-2 text-crimson font-mono text-xs tracking-widest uppercase mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>ARCHIVE // RANK 9 INVENTORY</span>
                </div>
                <h2 className="font-serif text-3xl md:text-5xl font-black text-parchment drop-shadow-md">
                  THE SOVEREIGN ARTIFACTS
                </h2>
              </div>
              <div className="font-mono text-xs text-zinc-300 mt-4 md:mt-0 max-w-sm leading-relaxed drop-shadow-md">
                Extracted relics of the Gu World. Hover cards for 3D perspective tilt or click to inspect full codex records.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ARTIFACTS.map((artifact, idx) => (
              <TiltCard
                key={idx}
                artifact={artifact}
                idx={idx}
                onSelect={(art) => setSelectedArtifact(art)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* CHAPTER 04: PORTAL & OBSIDIAN ALTAR PANEL                    */}
      {/* ============================================================ */}
      <section
        id="chapter-pact"
        className="min-h-screen flex flex-col items-center justify-center px-6 md:px-16 py-28 text-center pointer-events-auto"
      >
        {/* High-Contrast Obsidian Glassmorphic Altar Panel */}
        <div className="max-w-2xl w-full mx-auto rounded-3xl border border-crimson/40 bg-[#070709]/92 backdrop-blur-2xl p-10 md:p-14 shadow-[0_0_90px_rgba(0,0,0,0.98)] flex flex-col items-center text-center relative overflow-hidden">
          {/* Subtle glowing header highlight */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-crimson to-transparent" />

          <div
            className="w-16 h-16 rounded-full border-2 border-dashed border-crimson flex items-center justify-center mb-6 animate-spin"
            style={{ animationDuration: '24s' }}
          >
            <ShieldAlert className="w-7 h-7 text-crimson" />
          </div>

          <span className="font-mono text-xs text-crimson font-bold tracking-widest uppercase mb-3">
            CHAPTER 04 // FINAL PACT
          </span>

          <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-parchment tracking-tight mb-4 drop-shadow-lg">
            SEAL THE PACT
          </h2>

          <p className="font-mono text-xs md:text-sm text-zinc-300 max-w-lg mb-8 leading-relaxed">
            Interested in creative collaboration, WebGL 3D development, or visual editorial projects? 
            Initialize communication through the crimson seal.
          </p>

          {/* Master CTA Button */}
          <a
            href="mailto:contact@linxx.dev"
            className="group relative inline-flex items-center space-x-3 px-8 py-4 rounded-xl border border-crimson bg-crimson text-black font-mono font-bold text-xs md:text-sm tracking-widest uppercase transition-all duration-300 hover:shadow-[0_0_40px_rgba(255,26,26,0.85)] hover:scale-105 active:scale-95 cursor-pointer mb-8"
          >
            <span>INITIALIZE TRANSMISSION</span>
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Social Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] tracking-wider text-zinc-400">
            <a
              href="https://instagram.com/linxx_avo"
              target="_blank"
              rel="noreferrer"
              className="hover:text-crimson transition-colors"
            >
              [ INSTAGRAM: @LINXX_AVO ]
            </a>
            <span className="text-zinc-700">{'//'}</span>
            <a
              href="https://www.tiktok.com/@linxx"
              target="_blank"
              rel="noreferrer"
              className="hover:text-crimson transition-colors"
            >
              [ TIKTOK: @LINXX ]
            </a>
            <span className="text-zinc-700">{'//'}</span>
            <a
              href="https://github.com/LINXX-LABS"
              target="_blank"
              rel="noreferrer"
              className="hover:text-crimson transition-colors"
            >
              [ GITHUB: LINXX-LABS ]
            </a>
            <span className="text-zinc-700">{'//'}</span>
            <span aria-disabled="true" className="text-zinc-600">[ DISCORD: UNAVAILABLE ]</span>
          </div>
        </div>

        {/* Footer Metadata */}
        <div className="mt-16 pt-6 border-t border-zinc-900 max-w-2xl w-full font-mono text-[10px] text-zinc-500 flex flex-col md:flex-row items-center justify-between">
          <div>DESIGNED & ARCHITECTED BY LINXX_AVO // REVEREND INSANITY FAN TRIBUTE</div>
          <div className="mt-2 md:mt-0">AWWWARDS EXPERIMENTAL SOTD PROTOTYPE // 2026</div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* ARTIFACT DETAIL INSPECTION MODAL / DRAWER                    */}
      {/* ============================================================ */}
      {selectedArtifact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-6 pointer-events-auto"
          role="presentation"
        >
          <div
            className="relative max-w-xl w-full rounded-2xl border border-crimson/50 bg-obsidian-900 p-8 shadow-[0_0_70px_rgba(255,26,26,0.45)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="artifact-dialog-title"
          >
            <button
              ref={closeButtonRef}
              onClick={() => setSelectedArtifact(null)}
              className="absolute top-6 right-6 p-2 rounded-full border border-zinc-800 text-zinc-400 hover:text-parchment hover:border-crimson cursor-pointer"
              aria-label="Close artifact details"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="font-mono text-xs text-crimson font-bold mb-2">
              {selectedArtifact.rank}
            </div>

            <div className="flex items-baseline space-x-3 mb-4">
              <h3 id="artifact-dialog-title" className="font-serif text-3xl font-bold text-parchment">
                {selectedArtifact.name}
              </h3>
              <span className="font-serif text-lg text-crimson/80">{selectedArtifact.chinese}</span>
            </div>

            <p className="font-mono text-xs text-zinc-300 leading-relaxed mb-6">
              {selectedArtifact.lore}
            </p>

            <div className="p-4 rounded border border-zinc-800 bg-obsidian-800/60 font-mono text-xs text-zinc-400 mb-6 flex justify-between">
              <span>STATUS METRIC:</span>
              <span className="text-crimson font-bold">{selectedArtifact.stat}</span>
            </div>

            <button
              onClick={() => setSelectedArtifact(null)}
              className="w-full py-3 rounded border border-crimson/60 bg-crimson/15 text-parchment font-mono text-xs tracking-widest uppercase hover:bg-crimson hover:text-black transition-colors cursor-pointer font-bold"
            >
              CLOSE CODEX ARCHIVE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
