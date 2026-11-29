import { create } from 'zustand';

interface ExperienceState {
  mouse: { x: number; y: number };
  targetMouse: { x: number; y: number };
  scrollProgress: number;
  scrollVelocity: number;
  isLoaded: boolean;
  audioEnabled: boolean;
  activeSection: number;

  setMouse: (x: number, y: number) => void;
  setTargetMouse: (x: number, y: number) => void;
  setScroll: (progress: number, velocity: number) => void;
  setIsLoaded: (loaded: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleAudio: () => void;
  setActiveSection: (section: number) => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  mouse: { x: 0, y: 0 },
  targetMouse: { x: 0, y: 0 },
  scrollProgress: 0,
  scrollVelocity: 0,
  isLoaded: false,
  audioEnabled: false,
  activeSection: 0,

  setMouse: (x, y) => set({ mouse: { x, y } }),
  setTargetMouse: (x, y) => set({ targetMouse: { x, y } }),
  setScroll: (scrollProgress, scrollVelocity) => set({ scrollProgress, scrollVelocity }),
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
  setActiveSection: (activeSection) => set({ activeSection }),
}));

