'use client';

import React, { Component, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { HeroStage3D } from './HeroStage3D';
import { CameraRig } from './CameraRig';
import { PostEffects } from './PostEffects';
import { useExperienceStore } from '@/store/useExperienceStore';
import { getBrowserCapabilities } from '@/lib/browserCapabilities';
import { getRenderingProfile, type RenderingProfile } from '@/config/renderingProfile';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onError: () => void;
  fallback: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function MouseTracker() {
  const setTargetMouse = useExperienceStore((state) => state.setTargetMouse);
  const setMouse = useExperienceStore((state) => state.setMouse);

  useEffect(() => {
    let lastHudUpdate = 0;

    const pushPointer = (clientX: number, clientY: number) => {
      const x = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const y = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      setTargetMouse(x, y);

      const now = performance.now();
      if (now - lastHudUpdate >= 66) {
        lastHudUpdate = now;
        setMouse(x, y);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      pushPointer(event.clientX, event.clientY);
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        pushPointer(event.touches[0].clientX, event.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [setTargetMouse, setMouse]);

  return null;
}

function EditorialFallbackVisual({ statusMessage }: { statusMessage: string }) {
  return (
    <div className="fixed inset-0 z-0 w-full h-full bg-void overflow-hidden pointer-events-none">
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Explicit dimensions and high fetch priority keep hero LCP crisp without CLS when WebGL is absent. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/character-hero.jpg"
          alt="Fang Yuan monochrome portrait framed by crimson calligraphy"
          width={736}
          height={736}
          fetchPriority="high"
          className="w-[min(86vw,560px)] h-auto aspect-square object-cover opacity-75"
        />
      </div>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(8,8,10,0.12) 0%, rgba(8,8,10,0.72) 58%, rgba(8,8,10,0.98) 88%)',
        }}
      />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded border border-parchment/20 bg-obsidian-800/95">
        <span className="font-mono text-xs tracking-wider text-crimson-text">{statusMessage}</span>
      </div>
    </div>
  );
}

export function SceneCanvas() {
  const [profile, setProfile] = useState<RenderingProfile>(() =>
    getRenderingProfile(getBrowserCapabilities())
  );
  const [contextLost, setContextLost] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);

  const cameraMode = useExperienceStore((state) => state.cameraMode);
  const motionPaused = useExperienceStore((state) => state.motionPaused);
  const setEngineTelemetry = useExperienceStore((state) => state.setEngineTelemetry);

  useEffect(() => {
    const syncCapabilities = () => {
      const nextProfile = getRenderingProfile(getBrowserCapabilities());
      setProfile(nextProfile);
    };

    syncCapabilities();
    window.addEventListener('resize', syncCapabilities, { passive: true });
    return () => window.removeEventListener('resize', syncCapabilities);
  }, []);

  useEffect(() => {
    const actualDpr =
      typeof window !== 'undefined'
        ? Number(Math.min(window.devicePixelRatio || 1, profile.dpr[1]).toFixed(2))
        : profile.dpr[0];

    if (!profile.supportsWebGl) {
      setEngineTelemetry('fallback', 'html', 1, 0);
      return;
    }

    if (canvasFailed) {
      setEngineTelemetry('error', 'html', 1, 0);
      return;
    }

    if (contextLost) {
      setEngineTelemetry('context-lost', profile.tier, actualDpr, 0);
      return;
    }

    setEngineTelemetry('ready', profile.tier, actualDpr, profile.particleCount);
  }, [profile, contextLost, canvasFailed, setEngineTelemetry]);

  const motionActive = profile.enableBreathingMotion && !motionPaused && !profile.prefersReducedMotion;
  const shouldAnimate = motionActive || cameraMode === 'orbit';

  if (!profile.supportsWebGl) {
    return <EditorialFallbackVisual statusMessage="3D ENGINE UNAVAILABLE // HTML EXPERIENCE ACTIVE" />;
  }

  if (canvasFailed || contextLost) {
    return (
      <EditorialFallbackVisual
        statusMessage={
          contextLost
            ? 'WEBGL CONTEXT PAUSED // RESTORING GRAPHICS LAYER'
            : '3D ENGINE UNAVAILABLE // HTML EXPERIENCE ACTIVE'
        }
      />
    );
  }

  return (
    <div
      className={`fixed inset-0 z-0 w-full h-full bg-void overflow-hidden ${
        cameraMode === 'orbit' ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
    >
      {/* Progressive backdrop ensures immediate visual hero paint before WebGL textures finish uploading. */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/character-hero.jpg"
          alt=""
          aria-hidden="true"
          width={736}
          height={736}
          fetchPriority="high"
          className="w-[min(80vw,520px)] h-auto aspect-square object-cover opacity-20"
        />
      </div>

      <MouseTracker />

      <CanvasErrorBoundary
        onError={() => setCanvasFailed(true)}
        fallback={<EditorialFallbackVisual statusMessage="3D ENGINE UNAVAILABLE // HTML EXPERIENCE ACTIVE" />}
      >
        <Canvas
          camera={{ position: [0, 0, 4.4], fov: 45 }}
          dpr={profile.dpr}
          frameloop={shouldAnimate ? 'always' : 'demand'}
          role="img"
          aria-label="Interactive 3D portrait of Fang Yuan framed by rotating crimson Gu formation rings"
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
            stencil: false,
            depth: true,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleContextLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const handleContextRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', handleContextLost, false);
            canvas.addEventListener('webglcontextrestored', handleContextRestored, false);
          }}
        >
          <color attach="background" args={['#08080A']} />
          <CameraRig motionActive={motionActive} />
          <Suspense fallback={null}>
            <HeroStage3D particleCount={profile.particleCount} motionActive={motionActive} />
            {profile.enablePostEffects && (
              <PostEffects multisampling={profile.multisampling} motionActive={motionActive} />
            )}
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
