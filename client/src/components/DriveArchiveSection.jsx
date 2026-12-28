import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  ExternalLink,
  Copy,
  Check,
  Film,
  PlayCircle,
  Clapperboard,
} from 'lucide-react';
import { GOOGLE_DRIVE_PORTFOLIO_URL } from '../data/fallbackPortfolio';
import Tilt3DCard from './Tilt3DCard';

const DRIVE_FOLDERS = [
  {
    id: 0,
    icon: PlayCircle,
    title: 'Master Reels & Shorts',
    spec: '1080x1920 • 60FPS',
    desc: 'High-retention vertical edits with kinetic captions, beat-sync punch zooms, and layered SFX.',
  },
  {
    id: 1,
    icon: Film,
    title: 'Commercial Speedruns',
    spec: 'Brand Promos • Ads',
    desc: 'Fast-paced product showcases, whip transitions, and vibrant luminance color pop.',
  },
  {
    id: 2,
    icon: Clapperboard,
    title: '4K Live Camera Shoots',
    spec: '4K UHD • Rec.709',
    desc: 'Real camera hospitality & event showcases with gimbal smoothing and spatial soundscapes.',
  },
];

export default function DriveArchiveSection() {
  const [activeFolder, setActiveFolder] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleOpenDrive = () => {
    window.open(GOOGLE_DRIVE_PORTFOLIO_URL, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(GOOGLE_DRIVE_PORTFOLIO_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="drive-archive" className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="gloss-card overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-12"
        >
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left: Clean Interactive 3D-Tilting Drive Artwork (No Glare, No Extra Overlay Pills) */}
            <div className="lg:col-span-5">
              <Tilt3DCard
                maxTilt={12}
                glareOpacity={0}
                scaleOnHover={1.02}
                className="cursor-pointer"
                onClick={handleOpenDrive}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenDrive();
                  }
                }}
                aria-label="Open Best Edits on Google Drive"
              >
                <div className="relative h-[320px] overflow-hidden rounded-2xl border border-white/20 bg-[#050103] shadow-burgundy-lg sm:h-[370px]">
                  <img
                    src="/assets/images/drive_vault_3d.jpg"
                    alt="3D glossy Google Drive media vault emblem"
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 ${
                      activeFolder !== null ? 'scale-105' : 'scale-100'
                    }`}
                  />
                </div>
              </Tilt3DCard>
            </div>

            {/* Right: Interactive Folder Selector + Drive Actions */}
            <div className="lg:col-span-7">
              <span className="gloss-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                <FolderOpen className="h-3.5 w-3.5 text-[#F4B8C4]" />
                <span>Google Drive Archive</span>
              </span>

              <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                Check Out My Best Edits on{' '}
                <span className="text-gradient-burgundy">Google Drive</span>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                Browse original master exports, raw cut comparisons, and vertical reels directly inside the Poseiden Edits cloud archive. Hover or click any category below to preview, or click the vault to open Drive.
              </p>

              {/* Interactive Folder Pills */}
              <div className="mt-6 space-y-3">
                {DRIVE_FOLDERS.map((folder) => {
                  const Icon = folder.icon;
                  const isActive = activeFolder === folder.id;
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onMouseEnter={() => setActiveFolder(folder.id)}
                      onMouseLeave={() => setActiveFolder(null)}
                      onClick={() =>
                        setActiveFolder((prev) =>
                          prev === folder.id ? null : folder.id
                        )
                      }
                      className={`flex w-full items-start gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                        isActive
                          ? 'border-white/40 bg-[#6D001A]/45 shadow-burgundy'
                          : 'border-white/15 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                          isActive
                            ? 'border-white/40 bg-[#C81E4A] text-white'
                            : 'border-white/20 bg-[#6D001A]/50 text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-heading text-sm font-semibold text-white">
                            {folder.title}
                          </h3>
                          <span className="font-mono text-[11px] text-[#F4B8C4]">
                            {folder.spec}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-white/70">
                          {folder.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href={GOOGLE_DRIVE_PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gloss-burgundy inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span>Open Best Edits Drive</span>
                  <ExternalLink className="h-4 w-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-gloss-dark inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#F4B8C4]" />
                      <span>Drive Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#F4B8C4]" />
                      <span>Copy Drive Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
