'use client';

import React from 'react';
import { VolumeX, Compass } from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useAudioAmbience } from '@/hooks/useAudioAmbience';
import { CHAPTERS } from '@/config/chapters';

export function HudNavbar() {
  const { mouse, audioEnabled, toggleAudio, scrollProgress } = useExperienceStore();
  const { playHoverTick } = useAudioAmbience();

  const handleScrollToChapter = (id: string) => {
    playHoverTick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const currentChapterIdx =
    scrollProgress < 0.28
      ? 0
      : scrollProgress < 0.62
      ? 1
      : scrollProgress < 0.88
      ? 2
      : 3;

  return (
    <>
      {/* Top Header HUD Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-3.5 border-b border-crimson/20 bg-void/80 backdrop-blur-md pointer-events-auto">
        {/* Left Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 bg-crimson animate-pulse rounded-full shadow-[0_0_10px_#FF1A1A]" />
          <div className="flex flex-col">
            <span className="font-mono text-xs font-bold tracking-widest text-parchment uppercase">
              DEVIL&apos;S INCARNATE
            </span>
            <span className="font-mono text-[9px] tracking-wider text-crimson/80">
              REVEREND INSANITY // LINXX_AVO
            </span>
          </div>
        </div>

        {/* Center Interactive Chapter Switcher */}
        <nav className="hidden md:flex items-center space-x-1.5 px-2 py-1 rounded-full border border-crimson/25 bg-obsidian-900/80">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              onClick={() => handleScrollToChapter(ch.id)}
              onMouseEnter={playHoverTick}
              className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider transition-all duration-200 cursor-pointer ${
                currentChapterIdx === idx
                  ? 'bg-crimson text-black font-bold shadow-[0_0_12px_rgba(255,26,26,0.6)]'
                  : 'text-zinc-400 hover:text-parchment hover:bg-obsidian-800'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </nav>

        {/* Right Controls: Coordinates + Animated Equalizer Sound Toggle */}
        <div className="flex items-center space-x-4">
          {/* Real-time Cursor Coordinates */}
          <div className="hidden lg:flex items-center space-x-2 font-mono text-[10px] text-zinc-400">
            <Compass className="w-3 h-3 text-crimson" />
            <span>X: {mouse.x.toFixed(2)}</span>
            <span>Y: {mouse.y.toFixed(2)}</span>
          </div>

          {/* Audio Ambience Toggle with Live 5-Bar Frequency Equalizer */}
          <button
            onClick={() => {
              playHoverTick();
              toggleAudio();
            }}
            onMouseEnter={playHoverTick}
            aria-label={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
            aria-pressed={audioEnabled}
            className={`flex items-center space-x-2.5 px-3 py-1.5 rounded border text-xs font-mono transition-all duration-200 cursor-pointer ${
              audioEnabled
                ? 'border-crimson bg-crimson/20 text-crimson shadow-[0_0_15px_rgba(255,26,26,0.4)]'
                : 'border-zinc-800 bg-obsidian-800 text-zinc-400 hover:border-crimson/40 hover:text-parchment'
            }`}
          >
            {audioEnabled ? (
              <>
                {/* 5-Bar CSS Equalizer */}
                <div className="flex items-end space-x-0.5 h-3 w-4">
                  <span className="w-0.5 bg-crimson rounded-full animate-[bounce_0.6s_ease-in-out_infinite] h-full" />
                  <span className="w-0.5 bg-crimson rounded-full animate-[bounce_0.8s_ease-in-out_infinite_0.1s] h-3/4" />
                  <span className="w-0.5 bg-crimson rounded-full animate-[bounce_0.5s_ease-in-out_infinite_0.2s] h-full" />
                  <span className="w-0.5 bg-crimson rounded-full animate-[bounce_0.9s_ease-in-out_infinite_0.15s] h-2/3" />
                  <span className="w-0.5 bg-crimson rounded-full animate-[bounce_0.7s_ease-in-out_infinite_0.05s] h-5/6" />
                </div>
                <span className="text-[10px] font-bold tracking-wider">SOUND: ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span className="text-[10px] tracking-wider">SOUND: MUTED</span>
              </>
            )}
          </button>
        </div>

        {/* 1px Full-Width Crimson Progress Line at Bottom Edge of Navbar */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-crimson-dark via-crimson to-crimson-glow shadow-[0_0_8px_#FF1A1A] transition-all duration-75 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%` }}
        />
      </header>

      {/* Static HUD Reticles */}
      <div className="pointer-events-none fixed inset-0 z-30">
        <div className="absolute top-16 right-6 font-mono text-[9px] text-crimson/50 tracking-widest uppercase">
          SEC.01 // VOID_PROTOCOL // RANK 9
        </div>
      </div>
    </>
  );
}
