import React, { useEffect, useRef } from 'react';

/**
 * Zero-rerender 3D perspective tilt wrapper using a direct DOM ref + RAF loop
 * for silky 60-120fps hover responsiveness.
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 6,
  glareOpacity = 0.16,
  scaleOnHover = 1.01,
  style = {},
  ...props
}) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const stateRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const rafRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      reducedMotionRef.current = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const flush = () => {
    rafRef.current = 0;
    const el = cardRef.current;
    if (!el) return;
    const { rx, ry, gx, gy, active } = stateRef.current;
    el.style.transform = active
      ? `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, 1)`
      : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    el.style.transition = active
      ? 'transform 90ms linear'
      : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';

    if (glareRef.current && glareOpacity > 0) {
      glareRef.current.style.opacity = active ? '1' : '0';
      if (active) {
        glareRef.current.style.background = `radial-gradient(360px circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(255, 255, 255, ${glareOpacity}), rgba(109, 0, 26, 0.12) 40%, transparent 72%)`;
      }
    }
  };

  const scheduleFlush = () => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(flush);
  };

  const handlePointerMove = (e) => {
    if (reducedMotionRef.current) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);

    stateRef.current.rx = (0.5 - py) * 2 * maxTilt;
    stateRef.current.ry = (px - 0.5) * 2 * maxTilt;
    stateRef.current.gx = px * 100;
    stateRef.current.gy = py * 100;
    stateRef.current.active = true;
    scheduleFlush();
  };

  const handlePointerLeave = () => {
    stateRef.current.active = false;
    stateRef.current.rx = 0;
    stateRef.current.ry = 0;
    scheduleFlush();
  };

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          ...style,
        }}
        className={`relative h-full ${className}`}
        {...props}
      >
        {children}

        {glareOpacity > 0 && (
          <div
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
            style={{ opacity: 0 }}
          />
        )}
      </div>
    </div>
  );
}
