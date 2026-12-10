'use client';

import React from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

interface CameraControlDockProps {
  compact?: boolean;
}

export function CameraControlDock({ compact = false }: CameraControlDockProps) {
  const cameraMode = useExperienceStore((state) => state.cameraMode);
  const depthReliefEnabled = useExperienceStore((state) => state.depthReliefEnabled);
  const motionPaused = useExperienceStore((state) => state.motionPaused);
  const renderingTier = useExperienceStore((state) => state.renderingTier);
  const activeDpr = useExperienceStore((state) => state.activeDpr);
  const activeParticleCount = useExperienceStore((state) => state.activeParticleCount);
  const scrollProgress = useExperienceStore((state) => state.scrollProgress);
  const webglStatus = useExperienceStore((state) => state.webglStatus);

  const toggleCameraMode = useExperienceStore((state) => state.toggleCameraMode);
  const toggleDepthRelief = useExperienceStore((state) => state.toggleDepthRelief);
  const toggleMotionPaused = useExperienceStore((state) => state.toggleMotionPaused);
  const nudgeOrbit = useExperienceStore((state) => state.nudgeOrbit);
  const resetOrbit = useExperienceStore((state) => state.resetOrbit);

  const webglReady = webglStatus === 'ready';
  const orbitActive = cameraMode === 'orbit';

  return (
    <aside
      aria-label="3D camera and motion controls"
      className={`rounded-[12px] border border-parchment/15 bg-obsidian-800 text-parchment pointer-events-auto ${
        compact ? 'p-4 w-full' : 'p-4 w-72'
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-parchment/15">
        <span className="font-mono text-xs font-semibold tracking-wider text-parchment uppercase">
          3D Stage Controls
        </span>
        <span className="font-mono text-xs text-crimson-text uppercase tabular-nums">
          {renderingTier}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={orbitActive}
          disabled={!webglReady}
          onClick={toggleCameraMode}
          className="min-h-[44px] w-full px-3 rounded-[6px] border border-parchment/15 bg-obsidian-700/70 hover:border-crimson-text disabled:opacity-50 flex items-center justify-between gap-3 transition-colors"
        >
          <span className="font-mono text-xs text-parchment">Camera Orbit</span>
          <span className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span className={orbitActive ? 'text-crimson-text font-semibold' : 'text-ink-muted'}>
              {orbitActive ? 'Orbit' : 'Parallax'}
            </span>
            <span
              aria-hidden="true"
              className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                orbitActive ? 'bg-crimson justify-end' : 'bg-void border border-parchment/25 justify-start'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-parchment" />
            </span>
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={depthReliefEnabled}
          disabled={!webglReady}
          onClick={toggleDepthRelief}
          className="min-h-[44px] w-full px-3 rounded-[6px] border border-parchment/15 bg-obsidian-700/70 hover:border-crimson-text disabled:opacity-50 flex items-center justify-between gap-3 transition-colors"
        >
          <span className="font-mono text-xs text-parchment">Depth Relief</span>
          <span className="flex items-center gap-2 font-mono text-xs">
            <span className={depthReliefEnabled ? 'text-crimson-text font-semibold' : 'text-ink-muted'}>
              {depthReliefEnabled ? 'On' : 'Flat'}
            </span>
            <span
              aria-hidden="true"
              className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                depthReliefEnabled ? 'bg-crimson justify-end' : 'bg-void border border-parchment/25 justify-start'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-parchment" />
            </span>
          </span>
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={!motionPaused}
          onClick={toggleMotionPaused}
          className="min-h-[44px] w-full px-3 rounded-[6px] border border-parchment/15 bg-obsidian-700/70 hover:border-crimson-text flex items-center justify-between gap-3 transition-colors"
        >
          <span className="font-mono text-xs text-parchment">Scene Motion</span>
          <span className="flex items-center gap-2 font-mono text-xs">
            <span className={!motionPaused ? 'text-crimson-text font-semibold' : 'text-ink-muted'}>
              {motionPaused ? 'Paused' : 'Playing'}
            </span>
            <span
              aria-hidden="true"
              className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                !motionPaused ? 'bg-crimson justify-end' : 'bg-void border border-parchment/25 justify-start'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-parchment" />
            </span>
          </span>
        </button>
      </div>

      {/* Keyboard and single-pointer orbit controls satisfy WCAG 2.5.7 drag alternatives. */}
      {webglReady && orbitActive && (
        <div className="mt-3 pt-3 border-t border-parchment/15">
          <p className="font-mono text-xs text-parchment-muted mb-2">
            Drag stage or step camera angle:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => nudgeOrbit(-0.22, 0)}
              aria-label="Orbit camera left"
              className="min-h-[44px] rounded-[6px] border border-parchment/20 bg-void font-mono text-xs text-parchment hover:border-crimson-text hover:text-crimson-text transition-colors"
            >
              Left
            </button>
            <button
              type="button"
              onClick={resetOrbit}
              aria-label="Reset camera view"
              className="min-h-[44px] rounded-[6px] border border-parchment/20 bg-void font-mono text-xs text-parchment-muted hover:border-crimson-text hover:text-parchment transition-colors"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => nudgeOrbit(0.22, 0)}
              aria-label="Orbit camera right"
              className="min-h-[44px] rounded-[6px] border border-parchment/20 bg-void font-mono text-xs text-parchment hover:border-crimson-text hover:text-crimson-text transition-colors"
            >
              Right
            </button>
          </div>
        </div>
      )}

      <dl className="mt-3 pt-3 border-t border-parchment/15 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-xs tabular-nums">
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">DPR</dt>
          <dd className="text-parchment">{activeDpr.toFixed(1)}x</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Embers</dt>
          <dd className="text-parchment">{activeParticleCount}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Scroll</dt>
          <dd className="text-parchment">{Math.round(scrollProgress * 100)}%</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-ink-muted">Engine</dt>
          <dd className="text-crimson-text uppercase">{webglReady ? 'WebGL' : 'HTML'}</dd>
        </div>
      </dl>
    </aside>
  );
}
