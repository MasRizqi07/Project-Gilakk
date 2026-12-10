import { create } from 'zustand';
import { getChapterIndexForProgress } from '@/config/chapters';

export type CameraMode = 'parallax' | 'orbit';
export type AudioStatus = 'idle' | 'running' | 'muted' | 'unsupported' | 'error';
export type WebGlStatus = 'initializing' | 'ready' | 'fallback' | 'context-lost' | 'error';
export type EngineTierLabel = 'html' | 'low' | 'balanced' | 'high';

export interface OrbitNudge {
  azimuth: number;
  polar: number;
  version: number;
}

interface ExperienceState {
  mouse: { x: number; y: number };
  targetMouse: { x: number; y: number };
  scrollProgress: number;
  scrollVelocity: number;
  isLoaded: boolean;
  audioEnabled: boolean;
  audioStatus: AudioStatus;
  audioError: string | null;
  audioLevels: readonly [number, number, number, number, number];
  audioEnergy: number;
  activeSection: number;
  cameraMode: CameraMode;
  depthReliefEnabled: boolean;
  motionPaused: boolean;
  orbitNudge: OrbitNudge;
  orbitResetVersion: number;
  webglStatus: WebGlStatus;
  renderingTier: EngineTierLabel;
  activeDpr: number;
  activeParticleCount: number;
  selectedArtifactId: string | null;

  setMouse: (x: number, y: number) => void;
  setTargetMouse: (x: number, y: number) => void;
  setScroll: (progress: number, velocity: number) => void;
  setIsLoaded: (loaded: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleAudio: () => void;
  setAudioState: (status: AudioStatus, error?: string | null) => void;
  setAudioTelemetry: (levels: readonly [number, number, number, number, number], energy: number) => void;
  setActiveSection: (section: number) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  setDepthReliefEnabled: (enabled: boolean) => void;
  toggleDepthRelief: () => void;
  setMotionPaused: (paused: boolean) => void;
  toggleMotionPaused: () => void;
  nudgeOrbit: (azimuthDelta: number, polarDelta: number) => void;
  resetOrbit: () => void;
  setEngineTelemetry: (
    webglStatus: WebGlStatus,
    renderingTier: EngineTierLabel,
    activeDpr: number,
    activeParticleCount: number
  ) => void;
  setSelectedArtifactId: (id: string | null) => void;
}

const ZERO_LEVELS: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0];

export const useExperienceStore = create<ExperienceState>((set) => ({
  mouse: { x: 0, y: 0 },
  targetMouse: { x: 0, y: 0 },
  scrollProgress: 0,
  scrollVelocity: 0,
  isLoaded: false,
  audioEnabled: false,
  audioStatus: 'idle',
  audioError: null,
  audioLevels: ZERO_LEVELS,
  audioEnergy: 0,
  activeSection: 0,
  cameraMode: 'parallax',
  depthReliefEnabled: true,
  motionPaused: false,
  orbitNudge: { azimuth: 0, polar: 0, version: 0 },
  orbitResetVersion: 0,
  webglStatus: 'initializing',
  renderingTier: 'high',
  activeDpr: 1,
  activeParticleCount: 0,
  selectedArtifactId: null,

  setMouse: (x, y) => set({ mouse: { x, y } }),
  setTargetMouse: (x, y) => set({ targetMouse: { x, y } }),
  setScroll: (scrollProgress, scrollVelocity) =>
    set({
      scrollProgress,
      scrollVelocity,
      activeSection: getChapterIndexForProgress(scrollProgress),
    }),
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  setAudioEnabled: (audioEnabled) =>
    set((state) => ({
      audioEnabled,
      audioStatus: audioEnabled ? state.audioStatus : 'muted',
      audioLevels: audioEnabled ? state.audioLevels : ZERO_LEVELS,
      audioEnergy: audioEnabled ? state.audioEnergy : 0,
    })),
  toggleAudio: () =>
    set((state) => {
      const next = !state.audioEnabled;
      return {
        audioEnabled: next,
        audioStatus: next ? state.audioStatus : 'muted',
        audioLevels: next ? state.audioLevels : ZERO_LEVELS,
        audioEnergy: next ? state.audioEnergy : 0,
      };
    }),
  setAudioState: (audioStatus, audioError = null) => set({ audioStatus, audioError }),
  setAudioTelemetry: (audioLevels, audioEnergy) => set({ audioLevels, audioEnergy }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  toggleCameraMode: () =>
    set((state) => ({
      cameraMode: state.cameraMode === 'parallax' ? 'orbit' : 'parallax',
    })),
  setDepthReliefEnabled: (depthReliefEnabled) => set({ depthReliefEnabled }),
  toggleDepthRelief: () => set((state) => ({ depthReliefEnabled: !state.depthReliefEnabled })),
  setMotionPaused: (motionPaused) => set({ motionPaused }),
  toggleMotionPaused: () => set((state) => ({ motionPaused: !state.motionPaused })),
  nudgeOrbit: (azimuthDelta, polarDelta) =>
    set((state) => ({
      cameraMode: 'orbit',
      orbitNudge: {
        azimuth: azimuthDelta,
        polar: polarDelta,
        version: state.orbitNudge.version + 1,
      },
    })),
  resetOrbit: () =>
    set((state) => ({
      orbitResetVersion: state.orbitResetVersion + 1,
    })),
  setEngineTelemetry: (webglStatus, renderingTier, activeDpr, activeParticleCount) =>
    set({ webglStatus, renderingTier, activeDpr, activeParticleCount }),
  setSelectedArtifactId: (selectedArtifactId) => set({ selectedArtifactId }),
}));
