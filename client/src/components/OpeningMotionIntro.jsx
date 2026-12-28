import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const TITLE_WORDS = [
  { text: 'Poseiden', delayBase: 0.1 },
  { text: 'Edits', delayBase: 0.32 },
];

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

  el.style.color = `rgb(${r}, ${g}, ${b})`;
}

/**
 * Original full-viewport opening motion-graphics intro, optimized for butter-smooth 60-120fps:
 * - Static pulsing-free pill dot (removed animate-pulse slop)
 * - DPR capped at 1.25, 22 smooth bezier tracks, pointer lerp, reduced subdivisions
 * - Static text-shadow (zero per-frame shadow blur repaint) + throttled DOM style writes
 * - Auto-pauses completely when scrolled out of view
 */
export default function OpeningMotionIntro() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const charRefs = useRef({});
  const charCentersRef = useRef({});
  const lastIntensityRef = useRef({});
  const hoveredKeyRef = useRef(null);
  const isVisibleRef = useRef(true);
  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    smoothX: 0.5,
    smoothY: 0.5,
    clientX: -9999,
    clientY: -9999,
  });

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

    const tracks = Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      const isBurgundy = i % 3 === 0;
      const isHighlight = i % 6 === 0;
      return {
        t,
        speed: 0.14 + (i % 6) * 0.032,
        phase: (i * 0.21) % 1,
        dashLen: 0.18 + (i % 5) * 0.05,
        width: isHighlight ? 1.7 : 1.0 + (i % 3) * 0.3,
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
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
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
    const settleTimer = setTimeout(markCentersDirty, 950);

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
      if (centersDirty) measureCharCenters();
      const { clientX, clientY } = pointerRef.current;
      const hasPointer = clientX > -1000;
      const radius = 175;
      const radiusSq = radius * radius;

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
              : 0.3 + 0.28 * Math.sin(sec * 2.0 - globalIdx * 0.46);

            let cursorBoost = 0;
            const center = charCentersRef.current[key];
            if (hasPointer && center) {
              const dx = clientX - center.cx;
              const dy = clientY - center.cy;
              const distSq = dx * dx + dy * dy;
              if (distSq < radiusSq) {
                cursorBoost = Math.pow(1 - Math.sqrt(distSq) / radius, 1.35) * 0.95;
              }
            }
            intensity = Math.max(ambient, cursorBoost);
          }

          const prev = lastIntensityRef.current[key];
          if (prev === undefined || Math.abs(intensity - prev) > 0.015) {
            lastIntensityRef.current[key] = intensity;
            applyInteractiveLetterStyle(el, intensity);
          }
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
      const p = pointerRef.current;
      p.smoothX += (p.x - p.smoothX) * 0.08;
      p.smoothY += (p.y - p.smoothY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const swayBaseX = (p.smoothX - 0.5) * 34;
      const swayBaseY = (p.smoothY - 0.5) * 26;

      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i];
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
        ctx.strokeStyle = `rgba(${track.color}, ${track.baseAlpha * 0.52})`;
        ctx.lineWidth = track.width;
        ctx.stroke();

        const head = prefersReducedMotion
          ? (track.phase + 0.45) % 1
          : (sec * track.speed + track.phase) % 1.25;
        const tail = Math.max(0, head - track.dashLen);
        const clampedHead = Math.min(1, head);

        if (clampedHead > tail) {
          const steps = 6;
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
          grad.addColorStop(1, 'rgba(255, 255, 255, 0.9)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = track.width + 0.5;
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
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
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
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ willChange: 'transform' }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(109, 0, 26, 0.22) 0%, rgba(0, 0, 0, 0.35) 48%, rgba(0, 0, 0, 0.85) 100%)',
        }}
      />

      <div className="relative z-10 flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, x: -24, y: -8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="gloss-pill mb-7 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] text-white/90"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#C81E4A]" />
          <span>Video editing studio · Tamil Nadu, India</span>
        </motion.div>

        <div
          className="relative select-none py-1"
          onPointerLeave={() => {
            hoveredKeyRef.current = null;
          }}
        >
          <h1
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-heading text-5xl font-bold tracking-tight sm:text-7xl lg:text-8xl"
            style={{ textShadow: '0 0 22px rgba(200, 30, 74, 0.32)' }}
          >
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
                      initial={{ opacity: 0, x: -30, y: -10, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: word.delayBase + cIdx * 0.032,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onPointerEnter={() => {
                        hoveredKeyRef.current = key;
                      }}
                      onPointerLeave={() => {
                        if (hoveredKeyRef.current === key) {
                          hoveredKeyRef.current = null;
                        }
                      }}
                      className="inline-block cursor-default transition-transform duration-150 ease-out hover:-translate-y-1"
                      style={{ color: '#FFFFFF' }}
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </span>
            ))}
          </h1>

          <motion.div
            aria-hidden="true"
            initial={{ x: '-115%', opacity: 0 }}
            animate={{ x: '135%', opacity: [0, 0.72, 0] }}
            transition={{
              duration: 1.0,
              delay: 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-[-24deg] will-change-transform"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.38) 50%, rgba(200, 30, 74, 0.28) 75%, transparent 100%)',
            }}
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 max-w-xl text-sm font-normal text-white/75 sm:text-base"
        >
          CapCut PC video editing for Reels, brand promos, and 4K event films.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#home"
            className="gloss-pill group inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/45 hover:bg-[#6D001A]/45"
          >
            <span>Discover Poseiden</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
