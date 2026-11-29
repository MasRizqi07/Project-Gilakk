import { describe, expect, it } from 'vitest';
import { getRenderingProfile } from './renderingProfile';
import type { BrowserCapabilities } from '@/lib/browserCapabilities';

const baseCapabilities: BrowserCapabilities = {
  supportsWebGl: true,
  supportsWebGl2: true,
  prefersReducedMotion: false,
  isCoarsePointer: false,
  deviceMemory: 8,
  viewportWidth: 1440,
  hardwareConcurrency: 8,
};

describe('getRenderingProfile', () => {
  it('uses a high-quality profile for a capable desktop', () => {
    expect(getRenderingProfile(baseCapabilities)).toMatchObject({
      tier: 'high',
      particleCount: 380,
      enablePostEffects: true,
    });
  });

  it('uses a low-motion profile for reduced-motion devices', () => {
    expect(getRenderingProfile({ ...baseCapabilities, prefersReducedMotion: true })).toMatchObject({
      tier: 'low',
      particleCount: 120,
      enableBreathingMotion: false,
      enablePostEffects: false,
    });
  });

  it('returns a no-WebGL fallback profile', () => {
    expect(getRenderingProfile({ ...baseCapabilities, supportsWebGl: false }).tier).toBe('low');
  });
});
