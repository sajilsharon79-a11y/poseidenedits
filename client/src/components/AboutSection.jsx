import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Monitor,
  Clock,
  CheckCircle2,
  Mail,
  Instagram,
  Linkedin,
  PlayCircle,
} from 'lucide-react';
import SajilAvatar3DWrapper from './SajilAvatar3DWrapper';

const INSTAGRAM_URL = 'https://www.instagram.com/throttle_specter/';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/sajil-sharon-?utm_source=share_via&utm_content=profile&utm_medium=member_android';

export default function AboutSection() {
  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="gloss-card rounded-3xl p-6 sm:p-10 lg:p-12"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Creator Portrait */}
            <div className="lg:col-span-4">
              <div className="gloss-card relative mx-auto h-[380px] max-w-[310px] overflow-hidden rounded-2xl border border-white/20 shadow-burgundy-lg">
                <SajilAvatar3DWrapper />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/90">
                  <MapPin className="h-3.5 w-3.5 text-[#F4B8C4]" />
                  <span>Tamil Nadu, India</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/90">
                  <Monitor className="h-3.5 w-3.5 text-[#F4B8C4]" />
                  <span>CapCut PC Desktop</span>
                </span>
              </div>
            </div>

            {/* Bio, Specs & Socials */}
            <div className="lg:col-span-8">
              <span className="inline-block rounded-full border border-white/20 bg-[#6D001A]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                About the Creator
              </span>

              <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                Hi, I&apos;m <span className="text-gradient-burgundy">Sajil Sharon</span> — The Editor Behind Poseiden Edits
              </h2>

              <p className="mt-4 text-base leading-relaxed text-white/90">
                I am an experienced video editor based in Tamil Nadu, India, specializing in modern social media reels, brand promos, and live camera event shoots powered by <span className="font-semibold text-[#F4B8C4]">CapCut Desktop (PC)</span>.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
                My mission with <strong className="text-white">Poseiden Edits</strong> is to give creators, influencers, and brands agency-grade visual pacing, punchy sound design, and cinematic color grading with reliable turnaround and clear communication from start to final master export.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4">
                  <Monitor className="h-4 w-4 text-[#F4B8C4]" />
                  <div className="mt-2 text-xs text-white/60">Primary Suite</div>
                  <div className="font-heading text-sm font-semibold text-white">
                    CapCut PC Studio
                  </div>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4">
                  <Clock className="h-4 w-4 text-[#F4B8C4]" />
                  <div className="mt-2 text-xs text-white/60">Turnaround Speed</div>
                  <div className="font-heading text-sm font-semibold text-white">
                    24 – 48 Hours
                  </div>
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.04] p-4">
                  <CheckCircle2 className="h-4 w-4 text-[#F4B8C4]" />
                  <div className="mt-2 text-xs text-white/60">Revision Policy</div>
                  <div className="font-heading text-sm font-semibold text-white">
                    100% Client Satisfaction
                  </div>
                </div>
              </div>

              {/* Email, Instagram & LinkedIn Links */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <a
                  href="mailto:sajilsharon79@gmail.com"
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 transition hover:border-white/35 hover:bg-[#6D001A]/35"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-white/55">Email</div>
                    <div className="truncate text-xs font-semibold text-white">
                      sajilsharon79@gmail.com
                    </div>
                  </div>
                </a>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 transition hover:border-white/35 hover:bg-[#6D001A]/35"
                >
                  <Instagram className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-white/55">Instagram</div>
                    <div className="truncate text-xs font-semibold text-white">
                      @throttle_specter
                    </div>
                  </div>
                </a>

                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 transition hover:border-white/35 hover:bg-[#6D001A]/35"
                >
                  <Linkedin className="h-4 w-4 shrink-0 text-[#F4B8C4]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-white/55">LinkedIn</div>
                    <div className="truncate text-xs font-semibold text-white">
                      Sajil Sharon
                    </div>
                  </div>
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="mailto:sajilsharon79@gmail.com"
                  className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Sajil</span>
                </a>
                <a
                  href="#portfolio"
                  className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <PlayCircle className="h-4 w-4 text-[#F4B8C4]" />
                  <span>View Recent Edits</span>
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
