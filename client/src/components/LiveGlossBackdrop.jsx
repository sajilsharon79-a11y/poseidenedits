import React, { useEffect, useRef } from 'react';

/**
 * Optimized liquid-silk burgundy backdrop on pure obsidian (#000000).
 * Uses pre-feathered GPU radial gradients instead of expensive full-screen CSS
 * filter: blur(110-115px) passes, and skips pointer tracking on touch devices.
 */
export default function LiveGlossBackdrop() {
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;

    const applySpot = () => {
      rafId = 0;
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${targetX - 360}px, ${targetY - 360}px, 0)`;
      }
    };

    applySpot();

    const onPointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(applySpot);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
      style={{ contain: 'strict' }}
    >
      {/* Top-left pre-feathered burgundy ambient depth (no blur filter) */}
      <div
        className="animate-silk-a absolute -left-[18%] -top-[22%] h-[90vh] w-[90vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(158, 11, 45, 0.24) 0%, rgba(109, 0, 26, 0.16) 28%, rgba(61, 0, 15, 0.06) 54%, transparent 72%)',
        }}
      />

      {/* Mid-right deep burgundy ribbon glow (no blur filter) */}
      <div
        className="animate-silk-b absolute -right-[20%] top-[18%] h-[92vh] w-[84vw] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(200, 30, 74, 0.2) 0%, rgba(109, 0, 26, 0.26) 28%, rgba(61, 0, 15, 0.12) 50%, transparent 72%)',
        }}
      />

      {/* Bottom-left diffused burgundy reflection (no blur filter) */}
      <div
        className="animate-silk-a absolute -bottom-[26%] left-[2%] h-[85vh] w-[85vw] rounded-full"
        style={{
          animationDelay: '-11s',
          background:
            'radial-gradient(circle at 48% 50%, rgba(109, 0, 26, 0.22) 0%, rgba(61, 0, 15, 0.08) 44%, transparent 70%)',
        }}
      />

      {/* Subtle GPU pointer-reactive sheen */}
      <div
        ref={spotlightRef}
        className="absolute left-0 top-0 h-[720px] w-[720px] rounded-full"
        style={{
          willChange: 'transform',
          background:
            'radial-gradient(circle at center, rgba(255, 255, 255, 0.05) 0%, rgba(109, 0, 26, 0.08) 36%, transparent 66%)',
        }}
      />
    </div>
  );
}
