import { useState, useCallback } from 'react';

export function useParallaxTilt(maxAngle = 14) {
  const [style, setStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    glareX: 50,
    glareY: 50,
    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
  });

  const handleMouseMove = useCallback((e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((centerY - y) / centerY) * maxAngle;
    const rotateY = ((x - centerX) / centerX) * maxAngle;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`,
      glareX,
      glareY,
      transition: 'transform 0.1s ease-out'
    });
  }, [maxAngle]);

  const handleMouseLeave = useCallback(() => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      glareX: 50,
      glareY: 50,
      transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
    });
  }, []);

  return {
    tiltStyle: {
      transform: style.transform,
      transition: style.transition,
      '--mouse-x': `${style.glareX}%`,
      '--mouse-y': `${style.glareY}%`
    },
    handleMouseMove,
    handleMouseLeave
  };
}
