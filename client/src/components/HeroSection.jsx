import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle, CheckCircle2, MapPin } from 'lucide-react';
import HeroGlobeWrapper from './HeroGlobeWrapper';

const HIGHLIGHTS = [
  'Smooth Keyframe Transitions & Curves',
  'Kinetic Animated Captions & Sound FX',
  'Cinematic Rec.709 Color Grading',
  'Fast 24–48h Turnaround Guarantee',
];

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden py-20 sm:py-28"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Content Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="gloss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-white">
              <span className="h-2 w-2 rounded-full bg-[#C81E4A] animate-pulse" />
              <span>Poseiden Edits • CapCut PC Specialist</span>
              <span className="text-white/40">•</span>
              <span className="inline-flex items-center gap-1 text-[#F4B8C4]">
                <MapPin className="h-3 w-3" />
                Tamil Nadu, India
              </span>
            </div>

            <h2 className="mt-6 font-heading text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              High-Retention{' '}
              <span className="text-gradient-burgundy">Video Editing</span>{' '}
              by Sajil
            </h2>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Hi, I&apos;m <strong className="font-semibold text-white">Sajil</strong>, the video editor behind{' '}
              <strong className="font-semibold text-[#F4B8C4]">Poseiden Edits</strong> based in Tamil Nadu, India. I craft fast-paced, high-retention video edits for Instagram Reels, YouTube Shorts, Brand Promos, and 4K Live Camera Event Shoots using CapCut PC.
            </p>

            {/* Studio Checklist */}
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm text-white/85"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C81E4A]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
              >
                <span>Get a Quote</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#portfolio"
                className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
              >
                <PlayCircle className="h-4 w-4 text-[#F4B8C4]" />
                <span>View Work</span>
              </a>
            </div>
          </motion.div>

          {/* Right Interactive 3D Dotted-Matrix Globe Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto h-[310px] w-full max-w-[440px] sm:h-[360px] lg:h-[410px]">
              <HeroGlobeWrapper />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
