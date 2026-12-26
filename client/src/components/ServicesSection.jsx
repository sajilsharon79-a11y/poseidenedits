import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Smartphone,
  Megaphone,
  Clapperboard,
  Monitor,
  ArrowRight,
} from 'lucide-react';

const SERVICES = [
  {
    rank: '01',
    suit: 'REEL',
    icon: Smartphone,
    title: 'Instagram Reels & Shorts',
    tag: '9:16 Vertical',
    description:
      'High-retention edits tailored for Reels, TikTok, and YouTube Shorts with dynamic kinetic captions, frame-accurate punch zooms, optical-flow speed curves, and layered sound FX.',
    highlights: [
      'Dynamic auto-synced kinetic captions',
      'Optical-flow velocity speed ramps',
      'Multi-track SFX & vocal mastering',
    ],
  },
  {
    rank: '02',
    suit: 'PROMO',
    icon: Megaphone,
    title: 'Brand Promos & Ads',
    tag: 'Commercial',
    description:
      'Studio-grade commercial edits engineered for products, e-commerce brands, and digital campaigns using tight beat-sync cuts, whip transitions, and vibrant product color pop.',
    highlights: [
      'Micro-frame beat-sync cutting',
      'Product luminance & color pop',
      'Kinetic brand typography overlays',
    ],
  },
  {
    rank: '03',
    suit: '4K',
    icon: Clapperboard,
    title: 'Event & 4K Live Shoots',
    tag: '4K Master',
    description:
      'Cinematic real-camera editing for mansions, luxury hotels, residencies, weddings, and live showcases featuring smooth gimbal stabilization, Rec.709 LUT grading, and spatial soundscapes.',
    highlights: [
      'Multi-cam syncing & curation',
      'Rec.709 color grading & LUTs',
      'Crisp 4K 60FPS master export',
    ],
  },
  {
    rank: '04',
    suit: 'PC',
    icon: Monitor,
    title: 'CapCut PC Studio Precision',
    tag: 'Desktop Suite',
    description:
      'Full desktop multi-track timeline workflows with custom adjustment layers, mask tracking, and GPU-accelerated high-bitrate exports that deliver agency-level polish fast.',
    highlights: [
      'Multi-layer keyframe precision',
      'Custom audio & foley sound design',
      '24–48h express turnaround',
    ],
  },
];

// Gentle Rummy fan angles & vertical arc offsets
const FAN_LAYOUT = [
  { angle: -7, slot: -1.5, y: 22 },
  { angle: -2.5, slot: -0.5, y: 6 },
  { angle: 2.5, slot: 0.5, y: 6 },
  { angle: 7, slot: 1.5, y: 22 },
];

export default function ServicesSection() {
  const deckRef = useRef(null);
  const cardRefs = useRef([]);
  const [deckWidth, setDeckWidth] = useState(1180);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);

  useEffect(() => {
    const updateWidth = () => {
      if (deckRef.current) {
        setDeckWidth(deckRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Click outside any card (or press Escape) returns popped-out card back to fan
  useEffect(() => {
    if (selectedIdx === null) return;

    const handlePointerDownOutside = (e) => {
      const clickedInsideAnyCard = cardRefs.current.some(
        (el) => el && el.contains(e.target)
      );
      if (!clickedInsideAnyCard) {
        setSelectedIdx(null);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIdx]);

  const isDesktopSpread = deckWidth >= 1024;
  const cardWidth = Math.min(264, Math.max(228, Math.floor((deckWidth - 140) / 4)));
  const activeFocusIdx = selectedIdx !== null ? selectedIdx : hoveredIdx;
  const isSpread = activeFocusIdx !== null;

  return (
    <section id="services" className="relative overflow-hidden py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-block rounded-full border border-white/20 bg-[#6D001A]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
            Editing Services
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
            Crafted for Retention &amp;{' '}
            <span className="text-gradient-burgundy">Visual Impact</span>
          </h2>
          <p className="mt-4 text-base text-white/70">
            Every cut, transition, sound effect, and color grade is engineered in CapCut PC to keep viewers watching from the first frame to the last.
          </p>
        </motion.div>

        {/* Desktop: Rummy Fan that spreads wide with ZERO overlap on cursor interaction */}
        <div
          ref={deckRef}
          className={`relative mx-auto mt-12 ${
            isDesktopSpread
              ? 'flex h-[500px] w-full items-center justify-center'
              : 'grid gap-6 sm:grid-cols-2'
          }`}
        >
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            const fan = FAN_LAYOUT[index];
            const isSelected = selectedIdx === index;
            const isHovered = hoveredIdx === index;

            // Default compact Rummy fan spacing vs spread non-overlapping spacing
            const restStep = cardWidth * 0.78;
            const spreadStep = cardWidth + 24;
            let x = fan.slot * (isSpread ? spreadStep : restStep);
            let y = fan.y;
            let rotate = fan.angle;
            let scale = 1;
            let zIndex = 10 + index;
            let opacity = 1;

            if (isDesktopSpread) {
              if (isSpread && activeFocusIdx !== null) {
                // Keep all 4 cards fanned cleanly without overlapping the zoomed/popped card
                if (index < activeFocusIdx) {
                  x -= isSelected ? 24 : 16;
                  rotate = fan.angle * 0.75;
                  scale = isSelected ? 0.96 : 0.98;
                } else if (index > activeFocusIdx) {
                  x += isSelected ? 24 : 16;
                  rotate = fan.angle * 0.75;
                  scale = isSelected ? 0.96 : 0.98;
                }
              }

              if (isHovered && !isSelected) {
                y = -22;
                rotate = 0;
                scale = 1.07;
                zIndex = 40;
              }

              if (isSelected) {
                y = -34;
                rotate = 0;
                scale = 1.12;
                zIndex = 60;
              }
            } else {
              // Tablet / mobile responsive non-overlapping grid with hover zoom & pop-out
              x = 0;
              y = isSelected ? -14 : isHovered ? -8 : 0;
              rotate = 0;
              scale = isSelected ? 1.05 : isHovered ? 1.03 : 1;
              zIndex = isSelected ? 40 : isHovered ? 20 : 10;
            }

            return (
              <motion.button
                key={service.title}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                type="button"
                onClick={() => setSelectedIdx(index)}
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(index)}
                onBlur={() => setHoveredIdx(null)}
                aria-pressed={isSelected}
                aria-label={service.title}
                initial={{ opacity: 0, y: 40, scale: 0.94 }}
                whileInView={{ opacity: 1, y, scale }}
                viewport={{ once: true, amount: 0.1 }}
                animate={
                  isDesktopSpread
                    ? { x, y, rotate, scale, opacity }
                    : { x: 0, y, rotate: 0, scale, opacity: 1 }
                }
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 22,
                }}
                style={
                  isDesktopSpread
                    ? {
                        position: 'absolute',
                        zIndex,
                        width: `${cardWidth}px`,
                        transformOrigin: '50% 85%',
                      }
                    : {
                        position: 'relative',
                        zIndex,
                      }
                }
                className={`gloss-card flex flex-col rounded-2xl p-5 text-left ${
                  isSelected
                    ? '!border-white/60 shadow-[0_32px_80px_-10px_rgba(200,30,74,0.75),0_0_36px_rgba(255,255,255,0.2)]'
                    : isHovered
                    ? '!border-white/45 shadow-[0_24px_60px_-10px_rgba(109,0,26,0.75)]'
                    : 'hover:!border-white/35'
                }`}
              >
                {/* Inner Rummy Card Hairline Frame */}
                <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/10" />

                {/* Top-Left Rummy Card Corner Index + Tag */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex flex-col items-center leading-none">
                      <span className="font-mono text-sm font-bold text-[#F4B8C4]">
                        {service.rank}
                      </span>
                      <span className="mt-0.5 font-mono text-[9px] font-semibold tracking-wider text-white/65">
                        {service.suit}
                      </span>
                    </div>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                        isSelected || isHovered
                          ? 'border-white/40 bg-[#C81E4A] text-white'
                          : 'border-white/20 bg-[#6D001A]/55 text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-medium text-white/85">
                    {service.tag}
                  </span>
                </div>

                {/* Card Body */}
                <h3 className="relative z-10 mt-4 font-heading text-base font-semibold text-white">
                  {service.title}
                </h3>
                <p className="relative z-10 mt-2 text-xs leading-relaxed text-white/75">
                  {service.description}
                </p>

                <ul className="relative z-10 mt-4 space-y-1.5 border-t border-white/10 pt-3">
                  {service.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-center gap-2 text-[11px] text-white/85"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C81E4A]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Row: Selected CTA + Mirrored Rummy Corner Index */}
                <div className="relative z-10 mt-4 flex items-end justify-between pt-1">
                  <div>
                    {isSelected && (
                      <a
                        href="#contact"
                        onClick={(e) => e.stopPropagation()}
                        className="btn-gloss-burgundy inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                      >
                        <span>Book This Service</span>
                        <ArrowRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex rotate-180 flex-col items-center leading-none opacity-80">
                    <span className="font-mono text-xs font-bold text-[#F4B8C4]">
                      {service.rank}
                    </span>
                    <span className="font-mono text-[8px] font-semibold text-white/60">
                      {service.suit}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
