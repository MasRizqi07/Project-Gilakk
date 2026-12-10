'use client';

import { useCallback, useEffect } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

const ZERO_LEVELS: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0];

interface AudioEngineSingleton {
  ctx: AudioContext | null;
  masterGain: GainNode | null;
  analyser: AnalyserNode | null;
  filter: BiquadFilterNode | null;
  osc1: OscillatorNode | null;
  osc2: OscillatorNode | null;
  lfo: OscillatorNode | null;
  lfoGain: GainNode | null;
}

const engine: AudioEngineSingleton = {
  ctx: null,
  masterGain: null,
  analyser: null,
  filter: null,
  osc1: null,
  osc2: null,
  lfo: null,
  lfoGain: null,
};

function ensureAudioNodes(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!engine.ctx || engine.ctx.state === 'closed') {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) {
      useExperienceStore
        .getState()
        .setAudioState('unsupported', 'Web Audio API is unavailable in this browser.');
      return null;
    }

    const ctx = new AudioContextClass();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.82;

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    // Low atmospheric harmonic drone (55Hz A1 sawtooth + 82.41Hz E2 sine) with slow filter breathing.
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(55, ctx.currentTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(82.41, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(145, ctx.currentTime);
    filter.Q.setValueAtTime(3.6, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(38, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(masterGain);

    osc1.start();
    osc2.start();
    lfo.start();

    engine.ctx = ctx;
    engine.masterGain = masterGain;
    engine.analyser = analyser;
    engine.filter = filter;
    engine.osc1 = osc1;
    engine.osc2 = osc2;
    engine.lfo = lfo;
    engine.lfoGain = lfoGain;
  }

  return engine.ctx;
}

// Synchronous gesture entry point guarantees AudioContext starts inside the user click stack.
export function activateAmbientAudioFromGesture(): boolean {
  const store = useExperienceStore.getState();
  try {
    const ctx = ensureAudioNodes();
    if (!ctx || !engine.masterGain) {
      store.setAudioEnabled(false);
      return false;
    }

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          useExperienceStore.getState().setAudioState('running', null);
        })
        .catch(() => {
          const current = useExperienceStore.getState();
          current.setAudioState(
            'error',
            'Audio playback was blocked by browser autoplay policy. Click Sound to retry.'
          );
          current.setAudioEnabled(false);
        });
    } else {
      store.setAudioState('running', null);
    }

    engine.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    engine.masterGain.gain.setTargetAtTime(0.11, ctx.currentTime, 0.8);
    store.setAudioEnabled(true);
    return true;
  } catch {
    store.setAudioState('error', 'Audio ambience could not start on this device.');
    store.setAudioEnabled(false);
    return false;
  }
}

export function muteAmbientAudio(): void {
  const store = useExperienceStore.getState();
  if (engine.masterGain && engine.ctx && engine.ctx.state !== 'closed') {
    engine.masterGain.gain.cancelScheduledValues(engine.ctx.currentTime);
    engine.masterGain.gain.setTargetAtTime(0, engine.ctx.currentTime, 0.3);
  }
  store.setAudioEnabled(false);
  store.setAudioState('muted', null);
  store.setAudioTelemetry(ZERO_LEVELS, 0);
}

function disposeAudioEngine(): void {
  try {
    engine.osc1?.stop();
    engine.osc2?.stop();
    engine.lfo?.stop();
  } catch {
    // Ignore already-stopped oscillators during teardown.
  }
  engine.osc1?.disconnect();
  engine.osc2?.disconnect();
  engine.lfo?.disconnect();
  engine.lfoGain?.disconnect();
  engine.filter?.disconnect();
  engine.masterGain?.disconnect();
  engine.analyser?.disconnect();

  if (engine.ctx && engine.ctx.state !== 'closed') {
    void engine.ctx.close().catch(() => {
      // Teardown close failures cannot be recovered after unmount.
    });
  }

  engine.osc1 = null;
  engine.osc2 = null;
  engine.lfo = null;
  engine.lfoGain = null;
  engine.filter = null;
  engine.masterGain = null;
  engine.analyser = null;
  engine.ctx = null;
}

export function useAudioAmbience() {
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);
  const motionPaused = useExperienceStore((state) => state.motionPaused);
  const setAudioState = useExperienceStore((state) => state.setAudioState);
  const setAudioTelemetry = useExperienceStore((state) => state.setAudioTelemetry);

  useEffect(() => {
    if (!audioEnabled) {
      if (engine.masterGain && engine.ctx && engine.ctx.state !== 'closed') {
        engine.masterGain.gain.setTargetAtTime(0, engine.ctx.currentTime, 0.3);
      }
      setAudioState('muted', null);
      setAudioTelemetry(ZERO_LEVELS, 0);
      return;
    }

    if (!engine.ctx || engine.ctx.state === 'closed') {
      activateAmbientAudioFromGesture();
    } else if (engine.ctx.state === 'running' && engine.masterGain) {
      engine.masterGain.gain.setTargetAtTime(0.11, engine.ctx.currentTime, 0.8);
      setAudioState('running', null);
    }
  }, [audioEnabled, setAudioState, setAudioTelemetry]);

  useEffect(() => {
    if (!audioEnabled || motionPaused) {
      setAudioTelemetry(ZERO_LEVELS, 0);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAudioTelemetry([0.45, 0.65, 0.55, 0.7, 0.4], 0);
      return;
    }

    const analyser = engine.analyser;
    if (!analyser) return;

    const buffer = new Uint8Array(analyser.frequencyBinCount);
    let rafId = 0;
    let lastPush = 0;

    const sampleSpectrum = (now: number) => {
      // Sample at ~15Hz so HUD waveform bars stay responsive without saturating React renders.
      if (now - lastPush >= 66) {
        lastPush = now;
        analyser.getByteFrequencyData(buffer);

        const b0 = Math.min(1, (buffer[0] + buffer[1]) / 360);
        const b1 = Math.min(1, (buffer[2] + buffer[3]) / 340);
        const b2 = Math.min(1, (buffer[4] + buffer[5]) / 320);
        const b3 = Math.min(1, (buffer[6] + buffer[7]) / 300);
        const b4 = Math.min(1, (buffer[8] + buffer[9]) / 280);
        const energy = Math.min(1, (b0 + b1 + b2) / 3);

        setAudioTelemetry([b0, b1, b2, b3, b4], energy);
      }
      rafId = requestAnimationFrame(sampleSpectrum);
    };

    rafId = requestAnimationFrame(sampleSpectrum);
    return () => cancelAnimationFrame(rafId);
  }, [audioEnabled, motionPaused, setAudioTelemetry]);

  useEffect(() => {
    return () => {
      disposeAudioEngine();
    };
  }, []);

  const playHoverTick = useCallback(() => {
    if (!audioEnabled || !engine.ctx || engine.ctx.state !== 'running') return;
    try {
      const ctx = engine.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(175, ctx.currentTime + 0.075);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.085);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    } catch {
      // Transient click feedback must never interrupt navigation.
    }
  }, [audioEnabled]);

  return { playHoverTick };
}
