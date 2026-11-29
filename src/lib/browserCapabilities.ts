export interface BrowserCapabilities {
  supportsWebGl: boolean;
  supportsWebGl2: boolean;
  prefersReducedMotion: boolean;
  isCoarsePointer: boolean;
  deviceMemory: number;
  viewportWidth: number;
  hardwareConcurrency: number;
}

export function getBrowserCapabilities(): BrowserCapabilities {
  if (typeof window === 'undefined') {
    return {
      supportsWebGl: false,
      supportsWebGl2: false,
      prefersReducedMotion: false,
      isCoarsePointer: false,
      deviceMemory: 8,
      viewportWidth: 1280,
      hardwareConcurrency: 4,
    };
  }

  let supportsWebGl = false;
  let supportsWebGl2 = false;

  try {
    const canvas = document.createElement('canvas');
    supportsWebGl2 = Boolean(canvas.getContext('webgl2'));
    supportsWebGl = supportsWebGl2 || Boolean(canvas.getContext('webgl'));
  } catch {
    supportsWebGl = false;
  }

  const deviceMemory = 'deviceMemory' in navigator
    ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8)
    : 8;

  return {
    supportsWebGl,
    supportsWebGl2,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    deviceMemory,
    viewportWidth: window.innerWidth,
    hardwareConcurrency: navigator.hardwareConcurrency || 4,
  };
}
