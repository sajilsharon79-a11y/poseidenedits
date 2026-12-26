import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  UploadCloud,
  Scissors,
  MessageSquare,
  Sparkles,
  Zap,
  Layers,
  Cpu,
  Palette,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    track: 'V1 • INGEST',
    timecode: '00:00 — 00:15',
    icon: UploadCloud,
    title: 'Share Footage',
    description:
      'Send your raw camera clips, reference links, and creative direction via Google Drive or Email.',
    detail: 'Supports 1080p, 4K, Log/Rec.709 smartphone & mirrorless clips.',
  },
  {
    step: '02',
    track: 'V2 • CUT & FX',
    timecode: '00:15 — 00:35',
    icon: Scissors,
    title: 'Precision Editing',
    description:
      'Frame-accurate cuts, optical-flow speed curves, kinetic captions, layered SFX, and Rec.709 grading in CapCut PC.',
    detail: 'Beat-synced pacing built to maximize first-3-second hook retention.',
  },
  {
    step: '03',
    track: 'V3 • QC PASS',
    timecode: '00:35 — 00:50',
    icon: MessageSquare,
    title: 'Review & Refine',
    description:
      'Watch your draft cut and share timestamped feedback for clean, fast revisions until every frame hits right.',
    detail: 'Collaborative review loop until pacing, captions, and audio feel seamless.',
  },
  {
    step: '04',
    track: 'V4 • MASTER',
    timecode: '00:50 — 01:00',
    icon: Sparkles,
    title: '4K Master Delivery',
    description:
      'Receive crisp 1080p / 4K 60FPS exports formatted and optimized for Instagram Reels, Shorts, and brand campaigns.',
    detail: 'High-bitrate delivery ready for instant upload with zero compression loss.',
  },
];

const WHY_CHOOSE = [
  {
    icon: Zap,
    title: 'Optical-Flow Speed Curves',
    desc: 'Multi-point bezier curves and optical motion interpolation deliver buttery slow-motion and snappy whip transitions.',
  },
  {
    icon: Layers,
    title: 'Multi-Track Sound Design',
    desc: 'Layered risers, whooshes, bass impacts, and clean vocal mastering give every edit rhythmic weight.',
  },
  {
    icon: Palette,
    title: 'Rec.709 Color Grading',
    desc: 'Flat or smartphone footage is balanced with custom LUTs, skin-tone preservation, and clean contrast.',
  },
  {
    icon: Cpu,
    title: 'Hardware 4K 60FPS Output',
    desc: 'Desktop GPU-accelerated rendering ensures rapid 24–48h turnaround without compression banding.',
  },
];

export default function ProcessSection() {
  const containerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lockedIdx, setLockedIdx] = useState(null);

  const displayedIdx = lockedIdx !== null ? lockedIdx : activeIdx;
  const activeStep = STEPS[displayedIdx] || STEPS[0];

  // Click outside the timeline returns locked state to cursor hover flow
  useEffect(() => {
    if (lockedIdx === null) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setLockedIdx(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLockedIdx(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lockedIdx]);

  const progressRatio = (displayedIdx + 1) / STEPS.length;

  return (
    <section id="process" className="relative overflow-hidden py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Process Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full border border-white/20 bg-[#6D001A]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
            Workflow &amp; Craft
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
            From Raw Clips to{' '}
            <span className="text-gradient-burgundy">Master Edit</span>
          </h2>
          <p className="mt-4 text-base text-white/70">
            A streamlined four-step post-production workflow designed for creators, brands, and hospitality teams worldwide.
          </p>
        </motion.div>

        {/* Unique Studio Multi-Track Editing Timeline (Zero-Lag GPU Transitions, Non-Overlapping) */}
        <div
          ref={containerRef}
          onMouseLeave={() => {
            if (lockedIdx === null) setActiveIdx(0);
          }}
          className="mt-12"
        >
          {/* Timecode Scrubber Rail */}
          <div className="mb-7 hidden rounded-2xl border border-white/15 bg-black/50 px-5 py-3.5 lg:block">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-white/55">
              {STEPS.map((s, idx) => (
                <span
                  key={s.step}
                  className={`transition-colors duration-200 ${
                    displayedIdx === idx
                      ? 'font-semibold text-[#F4B8C4]'
                      : 'text-white/45'
                  }`}
                >
                  {s.track} • {s.timecode}
                </span>
              ))}
            </div>
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#6D001A] via-[#C81E4A] to-white transition-transform duration-300 ease-out will-change-transform"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>

          {/* 4-Track Cascading Timeline Clips (Zero Overlap, Pure GPU Transform) */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isFocused = displayedIdx === idx;
              const isLocked = lockedIdx === idx;
              const isPastOrActive = idx <= displayedIdx;

              // Gentle studio timeline stair-step rhythm on large screens without any overlap
              const staggerY =
                idx === 1
                  ? 'lg:translate-y-4'
                  : idx === 2
                  ? 'lg:translate-y-8'
                  : idx === 3
                  ? 'lg:translate-y-4'
                  : '';

              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className={staggerY}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    onClick={() =>
                      setLockedIdx((prev) => (prev === idx ? null : idx))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setLockedIdx((prev) => (prev === idx ? null : idx));
                      }
                    }}
                    aria-pressed={isLocked}
                    className={`group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-[transform,border-color,background-color] duration-200 ease-out will-change-transform ${
                      isFocused
                        ? '-translate-y-1.5 border-[#C81E4A]/80 bg-gradient-to-b from-[#6D001A]/45 via-[#18040A]/90 to-black/95 shadow-[0_20px_45px_-15px_rgba(200,30,74,0.45)]'
                        : 'border-white/15 bg-black/55 hover:-translate-y-1 hover:border-white/35'
                    }`}
                  >
                    {/* Top Timeline Clip Bar */}
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider transition-colors duration-200 ${
                            isPastOrActive
                              ? 'border-[#C81E4A]/60 bg-[#6D001A]/55 text-[#F4B8C4]'
                              : 'border-white/15 bg-white/[0.04] text-white/55'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isFocused ? 'bg-white' : 'bg-[#C81E4A]'
                            }`}
                          />
                          {item.track}
                        </span>

                        <span
                          className={`font-mono text-xs font-bold transition-colors duration-200 ${
                            isFocused ? 'text-white' : 'text-white/45'
                          }`}
                        >
                          {item.step}
                        </span>
                      </div>

                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors duration-200 ${
                          isFocused
                            ? 'border-white/40 bg-[#C81E4A] text-white shadow-burgundy'
                            : 'border-white/20 bg-[#6D001A]/55 text-white'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <h3 className="mt-4 font-heading text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-white/10 pt-3">
                      <p
                        className={`text-[11px] font-medium leading-relaxed transition-colors duration-200 ${
                          isFocused ? 'text-[#F4B8C4]' : 'text-white/50'
                        }`}
                      >
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Active Clip Inspector Readout */}
          <div className="mt-8 rounded-2xl border border-white/15 bg-black/50 px-5 py-4 lg:mt-14">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-lg border border-[#C81E4A]/50 bg-[#6D001A]/50 px-2.5 py-1 font-mono text-xs font-bold text-[#F4B8C4]">
                  STEP {activeStep.step}
                </span>
                <span className="font-heading text-sm font-semibold text-white">
                  {activeStep.title}
                </span>
                <span className="hidden text-xs text-white/60 sm:inline">
                  — {activeStep.detail}
                </span>
              </div>
              <span className="font-mono text-[11px] text-white/55">
                {activeStep.timecode}
              </span>
            </div>
          </div>
        </div>

        {/* Why Choose Poseiden Edits */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="gloss-card mt-12 rounded-2xl p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h3 className="font-heading text-xl font-bold text-white">
              Why Choose Poseiden Edits
            </h3>
            <span className="font-mono text-xs text-[#F4B8C4]">
              CapCut Desktop (PC) Pipeline
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-[#6D001A]/45 text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-heading text-sm font-semibold text-white">
                      {point.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-white/65">
                      {point.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
