import React, { useEffect, useRef } from 'react';

/**
 * Full-site live liquid-silk glossy backdrop in Black (#000000),
 * Burgundy (#6D001A / #9E0B2D), and diffused Silk White (#FFFFFF) highlights.
 * Uses GPU-composited transform3d for pointer lighting with zero React re-renders.
 */
export default function LiveGlossBackdrop() {
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.25;

    const applySpot = () => {
      rafId = 0;
      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${targetX - 420}px, ${targetY - 420}px, 0)`;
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
    >
      {/* Top-left diffused Silk White + Burgundy liquid glow */}
      <div
        className="animate-silk-a will-change-transform absolute -left-[12%] -top-[18%] h-[68vh] w-[68vw] rounded-full opacity-80 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.16) 0%, rgba(158, 11, 45, 0.34) 36%, rgba(109, 0, 26, 0.22) 64%, transparent 78%)',
        }}
      />

      {/* Mid-right deep Burgundy liquid ribbon glow */}
      <div
        className="animate-silk-b will-change-transform absolute -right-[14%] top-[28%] h-[72vh] w-[62vw] rounded-full opacity-85 blur-[115px]"
        style={{
          background:
            'radial-gradient(circle at 55% 45%, rgba(200, 30, 74, 0.32) 0%, rgba(109, 0, 26, 0.42) 42%, rgba(61, 0, 15, 0.25) 68%, transparent 80%)',
        }}
      />

      {/* Bottom-left diffused White-Silver + Burgundy silk reflection */}
      <div
        className="animate-silk-a will-change-transform absolute -bottom-[22%] left-[8%] h-[65vh] w-[65vw] rounded-full opacity-75 blur-[110px]"
        style={{
          animationDelay: '-9s',
          background:
            'radial-gradient(circle at 45% 50%, rgba(255, 255, 255, 0.14) 0%, rgba(109, 0, 26, 0.32) 44%, transparent 76%)',
        }}
      />

      {/* Live GPU-composited pointer-reactive glossy specular light */}
      <div
        ref={spotlightRef}
        className="will-change-transform absolute left-0 top-0 h-[840px] w-[840px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255, 255, 255, 0.085) 0%, rgba(109, 0, 26, 0.14) 38%, transparent 70%)',
        }}
      />

      {/* Subtle architectural hairline grid */}
      <div className="bg-studio-grid absolute inset-0 opacity-25" />
    </div>
  );
}
