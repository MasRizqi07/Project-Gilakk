'use client';

import React, { useEffect, useState, useRef } from 'react';

export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    // Only show on devices with fine pointer (mouse)
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    const handleMouseMove = (e: MouseEvent) => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      // Check hover state on interactive targets
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button') || target.closest('a') || target.closest('[data-interactive]'))) {
        setHovered(true);
      } else {
        setHovered(false);
      }
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    let animationFrameId: number;
    const animateRing = () => {
      // Smooth lerp for outer ring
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
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Outer Crimson Ink Ring */}
      <div
        ref={cursorRef}
        className={`absolute -top-5 -left-5 w-10 h-10 rounded-full border border-crimson/70 transition-all duration-150 ease-out flex items-center justify-center ${
          hovered
            ? 'scale-150 border-crimson bg-crimson/15 shadow-[0_0_20px_rgba(255,26,26,0.6)]'
            : 'scale-100 shadow-[0_0_10px_rgba(255,26,26,0.3)]'
        }`}
        style={{ willChange: 'transform' }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-crimson/60" />
      </div>

      {/* Center Precise Dot */}
      <div
        ref={dotRef}
        className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-crimson shadow-[0_0_8px_#FF1A1A]"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}

