'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

function SacredAstrolabeSVG({ percent }: { percent: number }) {
  const rotationDeg = (percent / 100) * 360;

  return (
    <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
      {/* Outer Rotating Gear / Astrolabe Ring */}
      <svg
        className="w-full h-full transition-transform duration-100 ease-out"
        viewBox="0 0 160 160"
        style={{ transform: `rotate(${rotationDeg}deg)` }}
      >
        {/* Outer Dashed Ring */}
        <circle
          cx="80"
          cy="80"
          r="72"
          fill="none"
          stroke="#FF1A1A"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          opacity="0.85"
        />

        {/* Outer Fine Orbit */}
        <circle
          cx="80"
          cy="80"
          r="62"
          fill="none"
          stroke="#FF1A1A"
          strokeWidth="0.8"
          opacity="0.4"
        />

        {/* Cardinal Crosshairs */}
        <line x1="80" y1="6" x2="80" y2="154" stroke="#FF1A1A" strokeWidth="0.8" opacity="0.5" />
        <line x1="6" y1="80" x2="154" y2="80" stroke="#FF1A1A" strokeWidth="0.8" opacity="0.5" />

        {/* 45 Degree Diagonals */}
        <line x1="28" y1="28" x2="132" y2="132" stroke="#FF1A1A" strokeWidth="0.5" opacity="0.3" />
        <line x1="132" y1="28" x2="28" y2="132" stroke="#FF1A1A" strokeWidth="0.5" opacity="0.3" />

        {/* Middle Daoist Octagon Ring */}
        <polygon
          points="80,26 118,42 134,80 118,118 80,134 42,118 26,80 42,42"
          fill="none"
          stroke="#FF1A1A"
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Inner Counter-Rotating Ring */}
        <circle
          cx="80"
          cy="80"
          r="34"
          fill="none"
          stroke="#FF1A1A"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          opacity="0.9"
        />
      </svg>

      {/* Center Sacred Core Pulse */}
      <div className="absolute w-4 h-4 rounded-full bg-crimson animate-ping opacity-75" />
      <div className="absolute w-3 h-3 rounded-full bg-crimson shadow-[0_0_18px_#FF1A1A]" />
    </div>
  );
}

export function Preloader() {
  const [percent, setPercent] = useState(0);
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [removed, setRemoved] = useState(false);
  const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoaded, setIsLoaded, setAudioEnabled } = useExperienceStore();

  useEffect(() => {
    const interval = setInterval(() => {
      setPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setReadyToEnter(true);
          return 100;
        }
        const increment = 4;
        return Math.min(100, prev + increment);
      });
    }, 60);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimeoutRef.current) {
        clearTimeout(exitTimeoutRef.current);
      }
    };
  }, []);

  const handleEnterRealm = () => {
    if (isExiting) return;
    setIsExiting(true);
    setAudioEnabled(true);
    exitTimeoutRef.current = setTimeout(() => {
      setIsLoaded(true);
      setRemoved(true);
    }, 1200);
  };

  if (removed || isLoaded) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto select-none overflow-hidden">
      {/* Top Split Curtain */}
      <div
        className={`absolute top-0 left-0 w-full h-1/2 bg-void border-b border-crimson/30 transition-transform duration-1000 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isExiting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Bottom Split Curtain */}
      <div
        className={`absolute bottom-0 left-0 w-full h-1/2 bg-void border-t border-crimson/30 transition-transform duration-1000 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isExiting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      {/* Central Content Container */}
      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-parchment transition-all duration-700 ease-out ${
          isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Left Telemetry Sidebar */}
        <div className="hidden lg:flex flex-col gap-2 absolute left-8 top-1/2 -translate-y-1/2 font-mono text-[9px] text-zinc-500 uppercase tracking-widest border-l border-zinc-800 pl-3">
          <span>APERTURE // AWAKENING</span>
          <span>HEAVEN&apos;S WILL: SUPPRESSED</span>
          <span>RIVER OF TIME: STANDBY</span>
        </div>

        {/* Right Telemetry Sidebar */}
        <div className="hidden lg:flex flex-col gap-2 absolute right-8 top-1/2 -translate-y-1/2 font-mono text-[9px] text-zinc-500 uppercase tracking-widest border-r border-zinc-800 pr-3 text-right">
          <span>RANK 9 DEMONIC APEX</span>
          <span>IMMORTAL ESSENCE: CHARGED</span>
          <span>PARALLAX DEPTH: READY</span>
        </div>

        {/* Animated Sacred Gu Astrolabe Dial */}
        <SacredAstrolabeSVG percent={percent} />

        {/* Cursive / Quote Lore */}
        <p className="font-serif italic text-base md:text-xl text-zinc-200 tracking-wide mb-3 max-w-lg text-center opacity-90 drop-shadow">
          &ldquo;Man is the spirit of all living beings, Gu are the essence of heaven and earth.&rdquo;
        </p>
        <span className="font-mono text-xs text-crimson tracking-widest uppercase mb-8">
          — GU ZHEN REN // REVEREND INSANITY
        </span>

        {/* Loading Progress Bar */}
        <div
          className="w-64 h-[2px] bg-zinc-800/80 rounded-full mb-3 overflow-hidden relative"
          role="progressbar"
          aria-label="Loading experience"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full bg-gradient-to-r from-crimson-dark via-crimson to-crimson-glow transition-all duration-150 ease-out shadow-[0_0_10px_#FF1A1A]"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="font-mono text-xs tracking-widest text-zinc-400 mb-8">
          INITIALIZING REALM: <span className="text-crimson font-bold">{percent.toString().padStart(3, '0')}%</span>
        </div>

        {/* Action Button: ENTER THE REALM */}
        <div className="h-14 flex items-center justify-center">
          {readyToEnter && (
            <button
              onClick={handleEnterRealm}
              className="group relative px-8 py-3.5 rounded border border-crimson bg-crimson/15 text-parchment font-mono text-xs tracking-widest uppercase transition-all duration-300 hover:bg-crimson hover:text-black hover:shadow-[0_0_30px_rgba(255,26,26,0.9)] cursor-pointer"
            >
              <span className="relative z-10 flex items-center space-x-2 font-bold">
                <span>[ ENTER THE REALM ]</span>
              </span>
              <div className="absolute inset-0 rounded bg-crimson opacity-0 group-hover:opacity-20 blur transition-opacity" />
            </button>
          )}
        </div>

        {/* Bottom Status */}
        <div className="absolute bottom-6 font-mono text-[9px] text-zinc-600 tracking-widest uppercase">
          SPRING AUTUMN CICADA // AWWWARDS SOTD CANDIDATE
        </div>
      </div>
    </div>
  );
}
