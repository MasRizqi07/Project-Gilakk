import type { BrowserCapabilities } from '@/lib/browserCapabilities';

export type RenderingTier = 'low' | 'balanced' | 'high';

export interface RenderingProfile {
  tier: RenderingTier;
  dpr: [number, number];
  particleCount: number;
  multisampling: number;
  enablePostEffects: boolean;
  enableBreathingMotion: boolean;
  enableCursorMotion: boolean;
}

export function getRenderingProfile(capabilities: BrowserCapabilities): RenderingProfile {
  const constrained =
    capabilities.prefersReducedMotion ||
    capabilities.deviceMemory <= 4 ||
    capabilities.hardwareConcurrency <= 4 ||
    capabilities.viewportWidth < 768;

  if (!capabilities.supportsWebGl) {
    return {
      tier: 'low',
      dpr: [1, 1],
      particleCount: 0,
      multisampling: 0,
      enablePostEffects: false,
      enableBreathingMotion: false,
      enableCursorMotion: false,
    };
  }

  if (constrained) {
    return {
      tier: 'low',
      dpr: [1, 1.25],
      particleCount: 120,
      multisampling: 0,
      enablePostEffects: false,
      enableBreathingMotion: false,
      enableCursorMotion: !capabilities.isCoarsePointer,
    };
  }

  if (capabilities.viewportWidth <= 1024) {
    return {
      tier: 'balanced',
      dpr: [1, 1.5],
      particleCount: 240,
      multisampling: 2,
      enablePostEffects: true,
      enableBreathingMotion: true,
      enableCursorMotion: true,
    };
  }

  return {
    tier: 'high',
    dpr: [1, 2],
    particleCount: 380,
    multisampling: 4,
    enablePostEffects: true,
    enableBreathingMotion: true,
    enableCursorMotion: true,
  };
}
