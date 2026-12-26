import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * Reusable subtle 3D perspective tilt wrapper with mouse-tracked glossy glare.
 * Respects reduced-motion preferences and keeps tilt angles refined & executive.
 */
export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
  glareOpacity = 0.22,
  scaleOnHover = 1.015,
  style = {},
  ...props
}) {
  const cardRef = useRef(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxTilt, maxTilt]);

  const handlePointerMove = (e) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setGlarePos({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileHover={{ scale: scaleOnHover }}
        transition={{ duration: 0.25 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
          ...style,
        }}
        className={`relative h-full will-change-transform ${className}`}
        {...props}
      >
        {children}

        {/* Mouse-tracked glossy specular sheen (only when glareOpacity > 0) */}
        {glareOpacity > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: glarePos.active ? 1 : 0,
              background: `radial-gradient(420px circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, ${glareOpacity}), rgba(109, 0, 26, 0.14) 40%, transparent 72%)`,
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
