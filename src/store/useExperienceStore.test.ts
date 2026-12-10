import { beforeEach, describe, expect, it } from 'vitest';
import { useExperienceStore } from './useExperienceStore';

describe('useExperienceStore', () => {
  beforeEach(() => {
    useExperienceStore.setState({
      mouse: { x: 0, y: 0 },
      targetMouse: { x: 0, y: 0 },
      scrollProgress: 0,
      scrollVelocity: 0,
      isLoaded: false,
      audioEnabled: false,
      audioStatus: 'idle',
      audioError: null,
      audioLevels: [0, 0, 0, 0, 0],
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
    });
  });

  it('updates scroll progress, active section, and audio state', () => {
    const store = useExperienceStore.getState();
    store.setScroll(0.75, 4);
    store.toggleAudio();

    expect(useExperienceStore.getState()).toMatchObject({
      scrollProgress: 0.75,
      scrollVelocity: 4,
      activeSection: 2,
      audioEnabled: true,
    });
  });

  it('toggles camera orbit, depth relief, motion pause, and increments orbit nudges', () => {
    const store = useExperienceStore.getState();
    store.toggleCameraMode();
    store.toggleDepthRelief();
    store.toggleMotionPaused();
    store.nudgeOrbit(0.22, -0.1);
    store.resetOrbit();

    expect(useExperienceStore.getState()).toMatchObject({
      cameraMode: 'orbit',
      depthReliefEnabled: false,
      motionPaused: true,
      orbitNudge: { azimuth: 0.22, polar: -0.1, version: 1 },
      orbitResetVersion: 1,
    });
  });

  it('records live pointer and engine telemetry cleanly', () => {
    const store = useExperienceStore.getState();
    store.setMouse(0.45, -0.32);
    store.setEngineTelemetry('ready', 'balanced', 1.5, 240);

    expect(useExperienceStore.getState()).toMatchObject({
      mouse: { x: 0.45, y: -0.32 },
      webglStatus: 'ready',
      renderingTier: 'balanced',
      activeDpr: 1.5,
      activeParticleCount: 240,
    });
  });
});
