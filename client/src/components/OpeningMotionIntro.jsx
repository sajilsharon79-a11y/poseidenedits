import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const TITLE_WORDS = [
  { text: 'Poseiden', delayBase: 0.12 },
  { text: 'Edits', delayBase: 0.36 },
];

// Interpolate smoothly across Silk White (#FFFFFF) -> Rose (#F4B8C4) -> Crimson Burgundy (#C81E4A)
function applyInteractiveLetterStyle(el, intensity) {
  if (!el) return;
  const clamped = Math.max(0, Math.min(1, intensity));

  let r, g, b;
  if (clamped < 0.4) {
    const t = clamped / 0.4;
    r = Math.round(255 + (244 - 255) * t);
    g = Math.round(255 + (184 - 255) * t);
    b = Math.round(255 + (196 - 255) * t);
  } else if (clamped < 0.78) {
    const t = (clamped - 0.4) / 0.38;
    r = Math.round(244 + (200 - 244) * t);
    g = Math.round(184 + (30 - 184) * t);
    b = Math.round(196 + (74 - 196) * t);
  } else {
    const t = (clamped - 0.78) / 0.22;
    r = Math.round(200 + (255 - 200) * t);
    g = Math.round(30 + (255 - 30) * t);
    b = Math.round(74 + (255 - 74) * t);
  }

  const glowAlpha = (0.18 + clamped * 0.52).toFixed(2);
  el.style.color = `rgb(${r}, ${g}, ${b})`;
  el.style.textShadow = `0 0 ${Math.round(14 + clamped * 24)}px rgba(200, 30, 74, ${glowAlpha})`;
}

/**
 * Full-viewport opening motion-graphics intro:
 * - Sweeping live animated diagonal curve streams in Burgundy (#C81E4A) & Silk White (#FFFFFF)
 * - GPU-composited staggered diagonal entrance animation on "Poseiden Edits"
 * - Zero-rerender DOM-ref cursor-proximity letter color & glow reactivity
 * - Pauses automatically when scrolled out of view to keep the rest of the site fast
 */
export default function OpeningMotionIntro() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const charRefs = useRef({});
  const charCentersRef = useRef({});
  const hoveredKeyRef = useRef(null);
  const isVisibleRef = useRef(true);
  const pointerRef = useRef({ x: 0.5, y: 0.5, clientX: -9999, clientY: -9999 });

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let centersDirty = true;

    const tracks = Array.from({ length: 28 }, (_, i) => {
      const t = i / 27;
      const isBurgundy = i % 3 === 0;
      const isHighlight = i % 7 === 0;
      return {
        t,
        speed: 0.16 + (i % 6) * 0.035,
        phase: (i * 0.19) % 1,
        dashLen: 0.18 + (i % 5) * 0.055,
        width: isHighlight ? 1.8 : 1.0 + (i % 3) * 0.35,
        baseAlpha: isHighlight ? 0.42 : 0.14 + (i % 4) * 0.04,
        color: isBurgundy
          ? '200, 30, 74'
          : isHighlight
          ? '255, 255, 255'
          : '244, 184, 196',
      };
    });

    const measureCharCenters = () => {
      const centers = {};
      for (const [key, el] of Object.entries(charRefs.current)) {
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        centers[key] = {
          cx: rect.left + rect.width * 0.5,
          cy: rect.top + rect.height * 0.5,
        };
      }
      charCentersRef.current = centers;
      centersDirty = false;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      centersDirty = true;
    };

    const markCentersDirty = () => {
      centersDirty = true;
    };

    const onPointerMove = (e) => {
      pointerRef.current.x = e.clientX / Math.max(1, window.innerWidth);
      pointerRef.current.y = e.clientY / Math.max(1, window.innerHeight);
      pointerRef.current.clientX = e.clientX;
      pointerRef.current.clientY = e.clientY;
    };

    const onPointerLeaveWindow = () => {
      pointerRef.current.clientX = -9999;
      pointerRef.current.clientY = -9999;
    };

    resize();
    // Re-measure letter positions once the staggered entrance transform settles
    const settleTimer = setTimeout(markCentersDirty, 1100);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', markCentersDirty, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeaveWindow);

    const cubicPoint = (p0, p1, p2, p3, u) => {
      const inv = 1 - u;
      return (
        inv * inv * inv * p0 +
        3 * inv * inv * u * p1 +
        3 * inv * u * u * p2 +
        u * u * u * p3
      );
    };

    const updateLetterColors = (sec) => {
      if (centersDirty) {
        measureCharCenters();
      }
      const { clientX, clientY } = pointerRef.current;
      const hasPointer = clientX > -1000;
      const radius = 170;

      let globalIdx = 0;
      for (let wIdx = 0; wIdx < TITLE_WORDS.length; wIdx++) {
        const word = TITLE_WORDS[wIdx].text;
        for (let cIdx = 0; cIdx < word.length; cIdx++) {
          const key = `${wIdx}-${cIdx}`;
          const el = charRefs.current[key];

          let intensity;
          if (hoveredKeyRef.current === key) {
            intensity = 1;
          } else {
            const ambient = prefersReducedMotion
              ? wIdx === 0
                ? 0.35
                : 0.1
              : 0.32 + 0.28 * Math.sin(sec * 2.1 - globalIdx * 0.48);

            let cursorBoost = 0;
            const center = charCentersRef.current[key];
            if (hasPointer && center) {
              const dx = clientX - center.cx;
              const dy = clientY - center.cy;
              const distSq = dx * dx + dy * dy;
              if (distSq < radius * radius) {
                const dist = Math.sqrt(distSq);
                cursorBoost = Math.pow(1 - dist / radius, 1.35) * 0.95;
              }
            }
            intensity = Math.max(ambient, cursorBoost);
          }

          applyInteractiveLetterStyle(el, intensity);
          globalIdx++;
        }
      }
    };

    const renderFrame = (timeMs) => {
      if (!isVisibleRef.current || document.hidden) {
        rafId = 0;
        return;
      }

      const sec = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      const { x: px, y: py } = pointerRef.current;
      const swayBaseX = (px - 0.5) * 36;
      const swayBaseY = (py - 0.5) * 28;

      for (const track of tracks) {
        const t = track.t;
        const factor = 0.4 + t;
        const swayX = swayBaseX * factor;
        const swayY = swayBaseY * factor;

        const startX = -width * 0.08;
        const startY = height * (0.04 + t * 0.88) + swayY * 0.4;
        const cp1X = width * (0.28 + t * 0.14) + swayX;
        const cp1Y = height * (0.2 + t * 0.52) + swayY;
        const cp2X = width * (0.58 + t * 0.18) + swayX * 0.6;
        const cp2Y = height * (0.38 + t * 0.62) - swayY * 0.4;
        const endX = width * (0.42 + (1 - t) * 0.72);
        const endY = height * (1.12 - t * 0.12);

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
        ctx.strokeStyle = `rgba(${track.color}, ${track.baseAlpha * 0.55})`;
        ctx.lineWidth = track.width;
        ctx.stroke();

        const head = prefersReducedMotion
          ? (track.phase + 0.45) % 1
          : (sec * track.speed + track.phase) % 1.25;
        const tail = Math.max(0, head - track.dashLen);
        const clampedHead = Math.min(1, head);

        if (clampedHead > tail) {
          const steps = 10;
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const u = tail + ((clampedHead - tail) * s) / steps;
            const x = cubicPoint(startX, cp1X, cp2X, endX, u);
            const y = cubicPoint(startY, cp1Y, cp2Y, endY, u);
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          const headX = cubicPoint(startX, cp1X, cp2X, endX, clampedHead);
          const headY = cubicPoint(startY, cp1Y, cp2Y, endY, clampedHead);
          const tailX = cubicPoint(startX, cp1X, cp2X, endX, tail);
          const tailY = cubicPoint(startY, cp1Y, cp2Y, endY, tail);

          const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
          grad.addColorStop(0, `rgba(${track.color}, 0)`);
          grad.addColorStop(0.65, `rgba(${track.color}, ${track.baseAlpha * 1.3})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = track.width + 0.6;
          ctx.stroke();
        }
      }

      updateLetterColors(sec);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      if (!rafId && isVisibleRef.current && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        if (isVisibleRef.current) {
          markCentersDirty();
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && isVisibleRef.current) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame(0);

    return () => {
      clearTimeout(settleTimer);
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', markCentersDirty);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeaveWindow);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="opening"
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 pt-16"
    >
      {/* Live Motion-Graphics Sweeping Vector Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Soft Burgundy & Silk Ambient Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(109, 0, 26, 0.24) 0%, rgba(0, 0, 0, 0.35) 48%, rgba(0, 0, 0, 0.85) 100%)',
        }}
      />

      {/* Short, Executive Centerpiece (No Tiny Logo) */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center text-center">
        {/* Eyebrow sweeping along background curve direction */}
        <motion.div
          initial={{ opacity: 0, x: -32, y: -12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="gloss-pill mb-7 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/90"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#C81E4A] animate-pulse" />
          <span>Video Editing Studio • Tamil Nadu, India</span>
        </motion.div>

        {/* Cursor-Interactive + Sweeping Motion-Graphics Title */}
        <div
          className="relative select-none py-1"
          onPointerLeave={() => {
            hoveredKeyRef.current = null;
          }}
        >
          <h1 className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-heading text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl">
            {TITLE_WORDS.map((word, wIdx) => (
              <span key={word.text} className="inline-flex">
                {word.text.split('').map((char, cIdx) => {
                  const key = `${wIdx}-${cIdx}`;

                  return (
                    <motion.span
                      key={key}
                      ref={(el) => {
                        if (el) charRefs.current[key] = el;
                      }}
                      initial={{
                        opacity: 0,
                        x: -38,
                        y: -14,
                        scale: 0.9,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                      }}
                      transition={{
                        opacity: {
                          duration: 0.5,
                          delay: word.delayBase + cIdx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        x: {
                          duration: 0.6,
                          delay: word.delayBase + cIdx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        y: {
                          duration: 0.6,
                          delay: word.delayBase + cIdx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        scale: {
                          duration: 0.6,
                          delay: word.delayBase + cIdx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }}
                      onPointerEnter={() => {
                        hoveredKeyRef.current = key;
                      }}
                      onPointerLeave={() => {
                        if (hoveredKeyRef.current === key) {
                          hoveredKeyRef.current = null;
                        }
                      }}
                      className="inline-block cursor-default will-change-transform transition-transform duration-150 ease-out hover:-translate-y-1.5 hover:scale-105"
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </h1>

          {/* Diagonal Sweeping Light Ribbon Flash synchronized with intro text reveal */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-115%', opacity: 0 }}
            animate={{ x: '135%', opacity: [0, 0.85, 0] }}
            transition={{
              duration: 1.15,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-24deg] will-change-transform"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.45) 50%, rgba(200, 30, 74, 0.35) 75%, transparent 100%)',
              filter: 'blur(10px)',
            }}
          />
        </div>

        {/* Subtitle gliding in along the motion curve */}
        <motion.p
          initial={{ opacity: 0, x: -24, y: 12 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.62,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-4 max-w-xl text-sm font-normal text-white/75 sm:text-base"
        >
          High-retention CapCut PC editing for Reels, Brand Promos &amp; 4K Event Films.
        </motion.p>

        {/* Frosted Pill CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: 0.82,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#home"
            className="gloss-pill group inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-[#6D001A]/45"
          >
            <span>Discover Poseiden</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
