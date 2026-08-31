import React, { useEffect, useState } from 'react';

export default function SpotlightCursor() {
  const [pos, setPos] = useState({ x: -240, y: -240 });

  useEffect(() => {
    const handlePointerMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="grid-overlay"></div>
        <div className="ambient-glow glow-1"></div>
        <div className="ambient-glow glow-2"></div>
        <div className="ambient-glow glow-3"></div>
        <div 
          className="spotlight-cursor" 
          id="spotlightCursor"
          style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        />
      </div>
    </>
  );
}
