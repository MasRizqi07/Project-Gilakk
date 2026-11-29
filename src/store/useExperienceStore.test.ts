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
      activeSection: 0,
    });
  });

  it('updates scroll and audio state', () => {
    const store = useExperienceStore.getState();
    store.setScroll(0.75, 4);
    store.toggleAudio();

    expect(useExperienceStore.getState()).toMatchObject({
      scrollProgress: 0.75,
      scrollVelocity: 4,
      audioEnabled: true,
    });
  });
});
