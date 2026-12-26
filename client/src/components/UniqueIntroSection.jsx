import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Film, Layers, Zap } from 'lucide-react';
import PoseidenLogo3DWrapper from './PoseidenLogo3DWrapper';

export default function UniqueIntroSection() {
  return (
    <section
      id="intro"
      className="relative overflow-hidden py-16 sm:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="gloss-card overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left: Interactive 3D Generated Poseiden Logo Object */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5"
            >
              <div className="gloss-card relative flex h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/20 sm:h-[380px]">
                {/* Live 3D Extruded Poseiden Object */}
                <div className="h-full w-full">
                  <PoseidenLogo3DWrapper />
                </div>
              </div>
            </motion.div>

            {/* Right: Short Studio Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-7"
            >
              <span className="gloss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                <Film className="h-3.5 w-3.5 text-[#F4B8C4]" />
                <span>Studio Identity</span>
              </span>

              <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                Where Raw Footage Turns Into{' '}
                <span className="text-gradient-burgundy">Scroll-Stopping Cinema</span>
              </h2>

              <p className="mt-4 text-base leading-relaxed text-white/80">
                <strong className="text-white">Poseiden Edits</strong> is a creative post-production studio led by{' '}
                <strong className="text-white">Sajil</strong> in{' '}
                <strong className="text-[#F4B8C4]">Tamil Nadu, India</strong>. Built around high-precision{' '}
                <strong className="text-white">CapCut PC</strong> workflows, every edit blends frame-accurate pacing, kinetic typography, custom soundscapes, and deep color grading so creators and brands capture attention in the first three seconds.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="gloss-card flex items-center gap-3 rounded-xl px-4 py-3">
                  <Zap className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <span className="text-sm font-medium text-white/90">
                    Retention-First Pacing &amp; Speed Ramps
                  </span>
                </div>
                <div className="gloss-card flex items-center gap-3 rounded-xl px-4 py-3">
                  <Layers className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <span className="text-sm font-medium text-white/90">
                    Multi-Track SFX &amp; 4K 60FPS Masters
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#portfolio"
                  className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <span>Explore Recent Edits</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#contact"
                  className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <span>Start a Project</span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
