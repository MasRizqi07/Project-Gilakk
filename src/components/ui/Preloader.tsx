'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';
import { activateAmbientAudioFromGesture, muteAmbientAudio } from '@/hooks/useAudioAmbience';

const PRELOAD_ASSETS = [
  '/assets/character-hero.jpg',
  '/assets/character-depth.png',
  '/assets/manuscript-bg.jpg',
] as const;

function SacredAstrolabeSVG({ percent }: { percent: number }) {
  const rotationDeg = (percent / 100) * 360;

  return (
    <div className="relative w-24 h-24 md:w-28 md:h-28 mb-6 flex items-center justify-center">
      <svg
        className="w-full h-full transition-transform duration-150 ease-out"
        viewBox="0 0 160 160"
        style={{ transform: `rotate(${rotationDeg}deg)` }}
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="80"
          r="72"
          fill="none"
          stroke="#FF4747"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          opacity="0.85"
        />
        <circle cx="80" cy="80" r="60" fill="none" stroke="#EAE6DF" strokeWidth="0.9" opacity="0.35" />
        <line x1="80" y1="8" x2="80" y2="152" stroke="#FF4747" strokeWidth="0.9" opacity="0.45" />
        <line x1="8" y1="80" x2="152" y2="80" stroke="#FF4747" strokeWidth="0.9" opacity="0.45" />
        <polygon
          points="80,26 118,42 134,80 118,118 80,134 42,118 26,80 42,42"
          fill="none"
          stroke="#FF4747"
          strokeWidth="1.25"
          opacity="0.8"
        />
        <circle
          cx="80"
          cy="80"
          r="34"
          fill="none"
          stroke="#EAE6DF"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          opacity="0.8"
        />
      </svg>
      <div className="absolute w-3 h-3 rounded-full bg-crimson" aria-hidden="true" />
    </div>
  );
}

export function Preloader() {
  const [percent, setPercent] = useState(0);
  const [readyToEnter, setReadyToEnter] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [removed, setRemoved] = useState(false);

  const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const { isLoaded, setIsLoaded } = useExperienceStore();

  useEffect(() => {
    let active = true;
    let settled = 0;

    const markOneSettled = () => {
      if (!active) return;
      settled += 1;
      const computed = Math.round((settled / PRELOAD_ASSETS.length) * 100);
      setPercent((prev) => Math.max(prev, computed));
      if (settled >= PRELOAD_ASSETS.length) {
        setReadyToEnter(true);
      }
    };

    const images = PRELOAD_ASSETS.map((src) => {
      const img = new window.Image();
      img.onload = markOneSettled;
      img.onerror = markOneSettled;
      img.src = src;
      if (img.complete) {
        queueMicrotask(markOneSettled);
      }
      return img;
    });

    // Guarantee entry stays reachable even if an asset request stalls on a constrained network.
    const maxWaitTimer = setTimeout(() => {
      if (!active) return;
      setPercent(100);
      setReadyToEnter(true);
    }, 1800);

    return () => {
      active = false;
      clearTimeout(maxWaitTimer);
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  useEffect(() => {
    if (readyToEnter && !isExiting && !removed) {
      enterButtonRef.current?.focus();
    }
  }, [readyToEnter, isExiting, removed]);

  useEffect(() => {
    if (removed || isLoaded) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const root = overlayRef.current;
      if (!root) return;

      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      );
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
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [removed, isLoaded]);

  useEffect(() => {
    return () => {
      if (exitTimeoutRef.current) {
        clearTimeout(exitTimeoutRef.current);
      }
    };
  }, []);

  const handleEnterRealm = (withAudio: boolean) => {
    if (isExiting) return;
    setIsExiting(true);
    if (withAudio) {
      activateAmbientAudioFromGesture();
    } else {
      muteAmbientAudio();
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const exitDelay = reducedMotion ? 10 : 850;

    exitTimeoutRef.current = setTimeout(() => {
      setIsLoaded(true);
      setRemoved(true);
      const main = document.getElementById('main-content');
      main?.focus({ preventScroll: true });
    }, exitDelay);
  };

  if (removed || isLoaded) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Enter Devil's Incarnate experience"
      className="fixed inset-0 z-50 pointer-events-auto select-none overflow-hidden"
    >
      <div
        className={`absolute top-0 left-0 w-full h-1/2 bg-void border-b border-crimson/35 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isExiting ? '-translate-y-full' : 'translate-y-0'
        }`}
      />
      <div
        className={`absolute bottom-0 left-0 w-full h-1/2 bg-void border-t border-crimson/35 transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          isExiting ? 'translate-y-full' : 'translate-y-0'
        }`}
      />

      <div
        className={`relative z-10 w-full h-full flex flex-col items-center justify-center px-6 py-8 text-parchment transition-opacity duration-500 ease-out ${
          isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <SacredAstrolabeSVG percent={percent} />

        <p className="font-serif italic text-xl md:text-2xl text-parchment tracking-wide mb-2 max-w-lg text-center text-balance">
          &ldquo;Man is the spirit of all living beings, Gu are the essence of heaven and earth.&rdquo;
        </p>
        <span className="font-mono text-xs text-crimson-text tracking-widest uppercase mb-7">
          GU ZHEN REN // REVEREND INSANITY
        </span>

        <div
          className="w-64 max-w-full h-1 bg-obsidian-700 rounded-full mb-3 overflow-hidden relative"
          role="progressbar"
          aria-label="Loading experience"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full bg-crimson transition-all duration-150 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="font-mono text-xs tracking-wider text-parchment-muted mb-7 tabular-nums">
          Loading stage assets:{' '}
          <span className="text-crimson-text font-semibold">{percent.toString().padStart(3, '0')}%</span>
        </div>

        <div className="min-h-[56px] flex flex-wrap items-center justify-center gap-3">
          {readyToEnter ? (
            <>
              {/* Deliberate focal CTA accent #1 under R-13. */}
              <button
                ref={enterButtonRef}
                type="button"
                onClick={() => handleEnterRealm(true)}
                className="min-h-[48px] px-7 py-3 rounded-[6px] border border-crimson bg-crimson text-void font-mono text-xs font-semibold tracking-wider uppercase transition-all duration-200 hover:bg-crimson-bright hover:shadow-[0_0_24px_rgba(255,42,42,0.5)] active:scale-[0.98]"
              >
                [ ENTER THE REALM ]
              </button>
              <button
                type="button"
                onClick={() => handleEnterRealm(false)}
                className="min-h-[48px] px-5 py-3 rounded-[6px] border border-parchment/25 bg-obsidian-800 text-parchment font-mono text-xs tracking-wider uppercase transition-colors duration-200 hover:border-crimson-text hover:text-crimson-text active:scale-[0.98]"
              >
                Enter Muted
              </button>
            </>
          ) : (
            <span className="font-mono text-xs text-ink-muted" aria-live="polite">
              Preparing textures and depth relief...
            </span>
          )}
        </div>

        <div className="absolute bottom-6 px-4 text-center font-mono text-xs text-ink-muted tracking-wider">
          SPRING AUTUMN CICADA // INTERACTIVE 3D ARCHIVE
        </div>
      </div>
    </div>
  );
}
