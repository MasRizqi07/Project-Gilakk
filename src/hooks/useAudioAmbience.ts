'use client';

import { useEffect, useRef } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export function useAudioAmbience() {
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);
  const setAudioEnabled = useExperienceStore((state) => state.setAudioEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    if (!audioEnabled) {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.5);
      }
      return;
    }

    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
        if (!AudioContextClass) {
          throw new Error('Web Audio API is not supported by this browser.');
        }
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Master Gain
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
        masterGain.connect(ctx.destination);
        gainNodeRef.current = masterGain;

        // Low dark drone (55Hz sub + 82.5Hz fifth)
        const osc1 = ctx.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(55, ctx.currentTime);

        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(82.41, ctx.currentTime);

        // Lowpass filter for dark rumble
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, ctx.currentTime);
        filter.Q.setValueAtTime(4.0, ctx.currentTime);

        // Connect oscillators
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(masterGain);

        osc1.start();
        osc2.start();
        osc1Ref.current = osc1;
        osc2Ref.current = osc2;
      }

      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch((error: unknown) => {
          console.error('Unable to resume the audio ambience context.', error);
        });
      }

      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0.12, audioCtxRef.current.currentTime, 1.2);
      }
    } catch (error: unknown) {
      console.error('Unable to initialize audio ambience.', error);
      setAudioEnabled(false);
    }

    return () => {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.4);
      }
    };
  }, [audioEnabled, setAudioEnabled]);

  useEffect(() => {
    return () => {
      osc1Ref.current?.stop();
      osc2Ref.current?.stop();
      osc1Ref.current?.disconnect();
      osc2Ref.current?.disconnect();
      gainNodeRef.current?.disconnect();

      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch((error: unknown) => {
          console.error('Unable to close the audio ambience context.', error);
        });
      }

      osc1Ref.current = null;
      osc2Ref.current = null;
      gainNodeRef.current = null;
      audioCtxRef.current = null;
    };
  }, []);

  const playHoverTick = () => {
    if (!audioEnabled || !audioCtxRef.current || audioCtxRef.current.state === 'closed') return;
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    } catch (error: unknown) {
      console.error('Unable to play the interface hover sound.', error);
    }
  };

  return { playHoverTick };
}

