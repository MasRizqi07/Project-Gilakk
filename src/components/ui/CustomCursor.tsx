'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

export function CustomCursor() {
  const motionPaused = useExperienceStore((state) => state.motionPaused);
  const cameraMode = useExperienceStore((state) => state.cameraMode);

  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);

  const disabled = motionPaused || cameraMode === 'orbit';

  useEffect(() => {
    if (disabled) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const handleMouseMove = (event: MouseEvent) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      mouseX = event.clientX;
      mouseY = event.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = event.target as HTMLElement | null;
      const isInteractive = Boolean(
        target &&
          (target.closest('button') ||
            target.closest('a[href]') ||
            target.closest('input') ||
            target.closest('textarea') ||
            target.closest('[role="switch"]') ||
            target.closest('[role="tab"]'))
      );
      setHovered(isInteractive);
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    let animationFrameId = 0;
    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      animationFrameId = requestAnimationFrame(animateRing);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    animationFrameId = requestAnimationFrame(animateRing);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
      visibleRef.current = false;
    };
  }, [disabled]);

  if (disabled || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <div
        ref={cursorRef}
        className={`absolute -top-4 -left-4 w-8 h-8 rounded-full border transition-[transform,border-color,background-color] duration-150 ease-out flex items-center justify-center ${
          hovered
            ? 'scale-125 border-crimson-text bg-crimson/10'
            : 'scale-100 border-crimson-text/75'
        }`}
        style={{ willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-crimson-text"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
