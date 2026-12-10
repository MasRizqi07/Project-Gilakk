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
      supportsWebGl: true,
      particleCount: 380,
      enablePostEffects: true,
      enableBreathingMotion: true,
    });
  });

  it('uses a balanced profile for tablet viewports', () => {
    expect(getRenderingProfile({ ...baseCapabilities, viewportWidth: 900 })).toMatchObject({
      tier: 'balanced',
      supportsWebGl: true,
      particleCount: 240,
      multisampling: 2,
    });
  });

  it('uses a low-motion profile for reduced-motion devices', () => {
    expect(getRenderingProfile({ ...baseCapabilities, prefersReducedMotion: true })).toMatchObject({
      tier: 'low',
      supportsWebGl: true,
      prefersReducedMotion: true,
      particleCount: 120,
      enableBreathingMotion: false,
      enablePostEffects: false,
      enableCursorMotion: false,
    });
  });

  it('returns a no-WebGL fallback profile', () => {
    expect(getRenderingProfile({ ...baseCapabilities, supportsWebGl: false })).toMatchObject({
      tier: 'low',
      supportsWebGl: false,
      particleCount: 0,
    });
  });
});
