'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';
import {
  activateAmbientAudioFromGesture,
  muteAmbientAudio,
  useAudioAmbience,
} from '@/hooks/useAudioAmbience';
import { CHAPTERS } from '@/config/chapters';
import { AudioMutedIcon, CloseCrossIcon, DaoSealMark, MenuLinesIcon } from './DaoIcons';
import { CameraControlDock } from './CameraControlDock';

export function HudNavbar() {
  const mouse = useExperienceStore((state) => state.mouse);
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);
  const audioStatus = useExperienceStore((state) => state.audioStatus);
  const audioError = useExperienceStore((state) => state.audioError);
  const audioLevels = useExperienceStore((state) => state.audioLevels);
  const scrollProgress = useExperienceStore((state) => state.scrollProgress);
  const activeSection = useExperienceStore((state) => state.activeSection);

  const { playHoverTick } = useAudioAmbience();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    closeDrawerRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavigate = (id: string) => {
    playHoverTick();
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      {/* Glass surface #1 of 2 (R-10): compact floating archival top bar. */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-parchment/15 bg-void/85 backdrop-blur-md pointer-events-auto">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-4 md:px-6 min-h-[60px]">
          <a
            href="#chapter-hero"
            onClick={(event) => {
              event.preventDefault();
              handleNavigate('chapter-hero');
            }}
            className="min-h-[44px] flex items-center gap-3 pr-2 rounded-[6px] text-parchment hover:text-crimson-text transition-colors"
          >
            <DaoSealMark className="w-6 h-6 text-crimson-text shrink-0" />
            <span className="flex flex-col leading-tight whitespace-nowrap">
              <span className="font-serif text-sm sm:text-base lg:text-lg font-bold tracking-wide text-parchment">
                DEVIL&apos;S INCARNATE
              </span>
              <span className="font-mono text-[11px] tracking-wider text-crimson-text">
                LINXX_AVO
              </span>
            </span>
          </a>

          <nav aria-label="Chapter navigation" className="hidden lg:flex items-center gap-1 whitespace-nowrap">
            {CHAPTERS.map((chapter, idx) => {
              const isActive = activeSection === idx;
              return (
                <a
                  key={chapter.id}
                  href={`#${chapter.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    handleNavigate(chapter.id);
                  }}
                  onMouseEnter={playHoverTick}
                  className={`min-h-[44px] px-3.5 flex items-center rounded-[6px] font-mono text-xs tracking-wider whitespace-nowrap transition-colors duration-200 border-b-2 ${
                    isActive
                      ? 'border-crimson-text text-parchment bg-obsidian-800/90 font-semibold'
                      : 'border-transparent text-parchment-muted hover:text-parchment hover:bg-obsidian-800/50'
                  }`}
                >
                  {chapter.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 lg:gap-4 shrink-0">
            <div
              className="hidden xl:flex items-center gap-2 font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap"
              aria-label="Pointer stage coordinates"
            >
              <span>X {mouse.x.toFixed(2)}</span>
              <span>Y {mouse.y.toFixed(2)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                playHoverTick();
                if (audioEnabled) {
                  muteAmbientAudio();
                } else {
                  activateAmbientAudioFromGesture();
                }
              }}
              aria-label={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
              aria-pressed={audioEnabled}
              className={`min-h-[44px] px-3 rounded-[6px] border font-mono text-xs whitespace-nowrap flex items-center gap-2 transition-colors duration-200 ${
                audioEnabled
                  ? 'border-crimson-text bg-obsidian-800 text-crimson-text'
                  : 'border-parchment/20 bg-obsidian-800 text-parchment-muted hover:border-crimson-text hover:text-parchment'
              }`}
            >
              {audioEnabled ? (
                <>
                  <span className="flex items-end gap-0.5 h-3.5 w-4" aria-hidden="true">
                    {audioLevels.map((level, idx) => {
                      const heightPct = Math.max(22, Math.round(level * 100));
                      return (
                        <span
                          key={idx}
                          className="w-0.5 bg-crimson-text rounded-sm transition-[height] duration-75"
                          style={{ height: `${heightPct}%` }}
                        />
                      );
                    })}
                  </span>
                  <span className="font-semibold">
                    <span className="hidden sm:inline">Sound: </span>On
                  </span>
                </>
              ) : (
                <>
                  <AudioMutedIcon className="w-4 h-4 shrink-0" />
                  <span>
                    <span className="hidden sm:inline">Sound: </span>Off
                  </span>
                </>
              )}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-sheet"
              className="lg:hidden min-h-[44px] min-w-[44px] px-3 rounded-[6px] border border-parchment/20 bg-obsidian-800 text-parchment font-mono text-xs whitespace-nowrap flex items-center gap-2 hover:border-crimson-text"
            >
              <MenuLinesIcon className="w-4 h-4 shrink-0" />
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div
          className="h-[2px] bg-crimson transition-[width] duration-75 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
          aria-hidden="true"
        />

        {audioError && (
          <div
            role="status"
            aria-live="polite"
            className="bg-obsidian-800 border-t border-crimson/40 px-4 py-2 text-center font-mono text-xs text-crimson-text"
          >
            {audioError}
          </div>
        )}
      </header>

      {/* Right-edge real Web Audio spectrum rail on wide viewports when sound is actively playing. */}
      {audioEnabled && audioStatus === 'running' && (
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-3 pointer-events-none select-none"
        >
          <div className="flex items-center gap-1 h-8">
            {audioLevels.map((level, idx) => (
              <span
                key={idx}
                className="w-0.5 bg-crimson-text rounded-sm transition-[height] duration-75"
                style={{ height: `${Math.max(18, Math.round(level * 100))}%` }}
              />
            ))}
          </div>
          <span className="font-mono text-[11px] tracking-widest text-parchment-muted [writing-mode:vertical-rl]">
            AUDIO / ON
          </span>
        </div>
      )}

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-void/90 flex justify-end pointer-events-auto">
          <div
            id="mobile-nav-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu and 3D controls"
            className="w-full max-w-xs h-full bg-obsidian-800 border-l border-parchment/15 p-5 flex flex-col gap-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-parchment/15 pb-3">
              <span className="font-serif text-lg font-bold text-parchment">Navigation &amp; Stage</span>
              <button
                ref={closeDrawerRef}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close mobile menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] border border-parchment/20 text-parchment hover:border-crimson-text hover:text-crimson-text"
              >
                <CloseCrossIcon className="w-4 h-4" />
              </button>
            </div>

            <nav aria-label="Mobile chapters" className="flex flex-col gap-2">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = activeSection === idx;
                return (
                  <a
                    key={chapter.id}
                    href={`#${chapter.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      handleNavigate(chapter.id);
                    }}
                    className={`min-h-[44px] px-3.5 rounded-[6px] flex items-center justify-between font-mono text-xs border transition-colors ${
                      isActive
                        ? 'border-crimson-text bg-obsidian-700 text-parchment font-semibold'
                        : 'border-parchment/15 bg-void/60 text-parchment-muted hover:text-parchment'
                    }`}
                  >
                    <span>{chapter.label}</span>
                    {isActive && <span className="text-crimson-text">Active</span>}
                  </a>
                );
              })}
            </nav>

            <CameraControlDock compact />
          </div>
        </div>
      )}

      {/* Compact mobile bottom chapter bar with safe-area padding; body reserves matching bottom space. */}
      <nav
        aria-label="Mobile chapter switcher"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-obsidian-800 border-t border-parchment/15 pointer-events-auto"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {CHAPTERS.map((chapter, idx) => {
            const isActive = activeSection === idx;
            return (
              <a
                key={chapter.id}
                href={`#${chapter.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  handleNavigate(chapter.id);
                }}
                className={`min-h-[44px] rounded-[6px] flex flex-col items-center justify-center font-mono text-[11px] transition-colors border-t-2 ${
                  isActive
                    ? 'border-crimson-text bg-obsidian-700 text-parchment font-semibold'
                    : 'border-transparent text-parchment-muted hover:text-parchment'
                }`}
              >
                <span>{chapter.index}</span>
                <span>{chapter.shortLabel}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}
