import React, { Suspense, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Sliders,
  Scissors,
  Palette,
  Waves,
  Type,
  ArrowRight,
  Mail,
  Send,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ExternalLink,
} from 'lucide-react';
import { fallbackPortfolioData } from '../data/fallbackPortfolio';
import Tilt3DCard from './Tilt3DCard';

const VideoLightbox = React.lazy(() => import('./VideoLightbox'));

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'reels', label: 'Reels' },
  { id: 'promos', label: 'Promos' },
  { id: 'events', label: 'Events' },
];

const TRANSFORMATION_STEPS = [
  {
    icon: Scissors,
    step: '01',
    title: 'Dynamic Reframe & Retention Cuts',
    desc: 'Wide horizontal raw footage is reframed into crisp 9:16 vertical composition, removing dead air and tightening every pause to hook viewers immediately.',
  },
  {
    icon: ArrowRight,
    step: '02',
    title: 'Optical-Flow Speed Ramping',
    desc: 'Bezier velocity curves smoothly accelerate transitions and emphasize key moments without jarring frame drops.',
  },
  {
    icon: Type,
    step: '03',
    title: 'Kinetic Captions & Safe-Zone Timing',
    desc: 'Word-by-word animated subtitles are synced frame-accurately to speech peaks and placed cleanly in social safe zones.',
  },
  {
    icon: Palette,
    step: '04',
    title: 'Rec.709 Color & Layered SFX Mastering',
    desc: 'Flat camera tones are graded for rich skin tones and contrast, backed by risers, whooshes, and clean vocal normalization.',
  },
];

function PortfolioCard({ project, onOpen }) {
  const videoRef = useRef(null);
  const previewOffset =
    project.id === 'live-shoot-mansions'
      ? '4'
      : project.id === 'product-speedrun'
      ? '1.5'
      : '0.5';

  const handleMouseEnter = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
    >
      <Tilt3DCard maxTilt={6} glareOpacity={0.2}>
        <article
          className="gloss-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl transition-colors hover:border-white/30"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={() => onOpen(project)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen(project);
            }
          }}
          aria-label={`Inspect ${project.title}`}
        >
          {/* Direct Video Preview (No Logo Overlay Before Video) */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#070204]">
            <video
              ref={videoRef}
              src={`${project.videoUrl}#t=${previewOffset}`}
              muted
              loop
              playsInline
              preload="metadata"
              className="relative z-[1] h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-0 z-[2] flex items-center justify-center bg-black/25 transition-colors duration-300 group-hover:bg-black/10">
              <div className="btn-gloss-burgundy flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110">
                <Play className="h-5 w-5 translate-x-0.5 fill-white text-white" />
              </div>
            </div>

            <div className="absolute right-3 top-3 z-[3] rounded-full border border-white/25 bg-black/80 px-3 py-1 text-xs font-medium text-white">
              {project.categoryLabel || project.category}
            </div>
          </div>

          <div className="flex flex-1 flex-col p-6">
            <div className="flex flex-wrap gap-2">
              {(project.tags || []).slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/15 bg-[#6D001A]/35 px-2.5 py-0.5 text-[11px] font-medium text-white/90"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="mt-3 font-heading text-lg font-semibold text-white">
              {project.title}
            </h3>
            <p className="mt-1.5 flex-1 text-sm text-white/70">
              {project.subtitle}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#F4B8C4] group-hover:text-white group-hover:underline">
                <span>Inspect Specs &amp; Breakdown</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="font-mono text-white/60">
                {project.specs?.aspect}
              </span>
            </div>
          </div>
        </article>
      </Tilt3DCard>
    </motion.div>
  );
}

function buildDefaultEmailBody(name, email, driveLink, submittedAt) {
  return [
    'Dear Sajil (Poseiden Edits),',
    '',
    'I watched your Raw vs. Edited showcase and would like to request a similar edit for my videos.',
    '',
    `• Name: ${name.trim() || '[Your Name]'}`,
    `• Reply Email: ${email.trim() || '[Your Email]'}`,
    `• Google Drive Link (Videos to Edit): ${driveLink.trim() || '[Paste your Google Drive link here]'}`,
    `• Time of Submit: ${submittedAt}`,
    '',
    'Kindly let me know the next steps. Looking forward to collaborating with you.',
    '',
    'Best regards,',
    `${name.trim() || '[Your Name]'}`,
  ].join('\n');
}

function SameOutputEmailModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [driveLink, setDriveLink] = useState('');
  const [submittedAt, setSubmittedAt] = useState(() =>
    new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  );
  const [customBody, setCustomBody] = useState(null);
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setSubmittedAt(
      new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    );
    setStatus('idle');
    setFeedback('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const messageBody =
    customBody !== null
      ? customBody
      : buildDefaultEmailBody(name, email, driveLink, submittedAt);

  const mailtoHref = `mailto:sajilsharon79@gmail.com?subject=${encodeURIComponent(
    `[Poseiden Edits] Same Output Request — ${name.trim() || 'New Client'}`
  )}&body=${encodeURIComponent(messageBody)}`;

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    'sajilsharon79@gmail.com'
  )}&su=${encodeURIComponent(
    `[Poseiden Edits] Same Output Request — ${name.trim() || 'New Client'}`
  )}&body=${encodeURIComponent(messageBody)}`;

  const handleSubmit = (e) => {
    e.preventDefault();

    const submitTimestamp = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    setSubmittedAt(submitTimestamp);

    const finalBody =
      customBody !== null
        ? customBody
        : buildDefaultEmailBody(name, email, driveLink, submitTimestamp);

    const redirectMailto = `mailto:sajilsharon79@gmail.com?subject=${encodeURIComponent(
      `[Poseiden Edits] Same Output Request — ${name.trim() || 'New Client'}`
    )}&body=${encodeURIComponent(finalBody)}`;

    window.location.href = redirectMailto;
    setStatus('success');
    setFeedback(
      'Your default email client has been opened with your formal request, Name, Drive link, and submission timestamp.'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="same-output-email-title"
    >
      <div
        className="gloss-card relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close email modal"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white transition hover:bg-[#6D001A]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-[#6D001A]/65 text-white">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h3
              id="same-output-email-title"
              className="font-heading text-xl font-bold text-white"
            >
              Send Email — Request This Output
            </h3>
            <p className="text-xs text-white/65">
              Pre-filled with your name, Google Drive footage link, and submit time.
            </p>
          </div>
        </div>

        {status === 'success' ? (
          <div className="mt-6 rounded-2xl border border-white/20 bg-[#6D001A]/35 p-6 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-[#F4B8C4]" />
            <h4 className="mt-3 font-heading text-lg font-bold text-white">
              Formal Email Prepared
            </h4>
            <p className="mt-1.5 text-sm text-white/80">{feedback}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={mailtoHref}
                className="btn-gloss-burgundy rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Open Mail App
              </a>
              <a
                href={gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gloss-dark rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Open in Gmail
              </a>
              <button
                type="button"
                onClick={onClose}
                className="btn-gloss-dark rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="same-output-name"
                  className="mb-1.5 block text-xs font-semibold text-white/85"
                >
                  Your Name *
                </label>
                <input
                  id="same-output-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Karthik"
                  className="w-full rounded-xl border border-white/20 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="same-output-email"
                  className="mb-1.5 block text-xs font-semibold text-white/85"
                >
                  Your Email *
                </label>
                <input
                  id="same-output-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/20 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="same-output-drive"
                className="mb-1.5 block text-xs font-semibold text-white/85"
              >
                Google Drive Link (Videos to Edit) *
              </label>
              <input
                id="same-output-drive"
                type="url"
                required
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full rounded-xl border border-white/20 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#F4B8C4]" />
                <span>Time of Submit</span>
              </span>
              <span className="font-mono text-white">{submittedAt}</span>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="same-output-body"
                  className="text-xs font-semibold text-white/85"
                >
                  Default Email Text (Editable)
                </label>
                {customBody !== null && (
                  <button
                    type="button"
                    onClick={() => setCustomBody(null)}
                    className="text-[11px] text-[#F4B8C4] hover:underline"
                  >
                    Reset to Auto-Fill
                  </button>
                )}
              </div>
              <textarea
                id="same-output-body"
                required
                rows={7}
                value={messageBody}
                onChange={(e) => setCustomBody(e.target.value)}
                className="w-full resize-y rounded-xl border border-white/20 bg-black/55 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-white/90 focus:border-[#C81E4A] focus:outline-none"
              />
            </div>

            {status === 'error' && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-[#6D001A]/40 px-3.5 py-2.5 text-xs text-white"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F4B8C4]" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <button
                type="submit"
                className="btn-gloss-burgundy inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <Send className="h-4 w-4" />
                <span>Open Mail App</span>
              </button>

              <a
                href={gmailHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gloss-dark inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold sm:text-sm"
              >
                <ExternalLink className="h-4 w-4 text-[#F4B8C4]" />
                <span>Open in Gmail</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function ComparisonShowcase({ comparison, onOpenEmailModal }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');

  const formatTime = (sec) => {
    if (!sec || Number.isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleScrub = (e) => {
    const vid = videoRef.current;
    if (!vid) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    vid.currentTime = ratio * (vid.duration || 1);
  };

  const handleFullscreen = () => {
    if (videoRef.current?.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const compSrc =
    comparison?.videoUrl || '/assets/videos/raw_vs_edited_comparison.mp4';

  return (
    <>
      {/* Side-by-Side Split: Video on Left, Transformation Breakdown on Right */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="gloss-card mt-16 overflow-hidden rounded-3xl p-5 sm:p-8"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Side: Compact Video Player (Not Full Screen) */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-black/80 shadow-burgundy">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-black/60 px-4 py-3">
                <div className="flex items-center gap-2 text-[11px] font-semibold">
                  <Sliders className="h-3.5 w-3.5 text-[#F4B8C4]" />
                  <span className="rounded-full border border-white/20 bg-white/[0.06] px-2 py-0.5 text-white/85">
                    Raw Video
                  </span>
                  <span className="text-white/40">→</span>
                  <span className="rounded-full border border-white/25 bg-[#6D001A]/80 px-2 py-0.5 text-white">
                    Edited Clip
                  </span>
                </div>
                <span className="font-mono text-[11px] text-white/60">
                  4K 60FPS
                </span>
              </div>

              <div
                className="relative aspect-video w-full cursor-pointer bg-black"
                onClick={togglePlay}
              >
                <video
                  ref={videoRef}
                  src={`${compSrc}#t=0.5`}
                  playsInline
                  loop
                  muted
                  preload="metadata"
                  onTimeUpdate={() => {
                    const vid = videoRef.current;
                    if (!vid) return;
                    setProgress((vid.currentTime / (vid.duration || 1)) * 100);
                    setCurrentTime(formatTime(vid.currentTime));
                  }}
                  onLoadedMetadata={() => {
                    if (videoRef.current)
                      setDuration(formatTime(videoRef.current.duration));
                  }}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="h-full w-full object-contain"
                />

                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <button
                      type="button"
                      aria-label="Play comparison video"
                      className="btn-gloss-burgundy flex h-14 w-14 items-center justify-center rounded-full"
                    >
                      <Play className="h-6 w-6 translate-x-0.5 fill-white text-white" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 border-t border-white/15 bg-black/90 px-4 py-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause comparison video' : 'Play comparison video'}
                  className="rounded-lg p-1 text-white transition hover:bg-white/10"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 fill-white" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute comparison video' : 'Mute comparison video'}
                  className="rounded-lg p-1 text-white transition hover:bg-white/10"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#F4B8C4]" />
                  )}
                </button>

                <span className="font-mono text-[11px] text-white/70">
                  {currentTime} / {duration}
                </span>

                <div
                  onClick={handleScrub}
                  role="slider"
                  aria-label="Video timeline scrubber"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  tabIndex={0}
                  className="h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/15"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6D001A] via-[#C81E4A] to-white transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="rounded-lg p-1 text-white transition hover:bg-white/10"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Side: How the Raw Video Is Transformed Into the Final Edit */}
          <div className="lg:col-span-6">
            <span className="gloss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              <Waves className="h-3.5 w-3.5 text-[#F4B8C4]" />
              <span>Raw-to-Master Breakdown</span>
            </span>

            <h3 className="mt-3 font-heading text-2xl font-bold text-white sm:text-3xl">
              How Raw Footage Becomes{' '}
              <span className="text-gradient-burgundy">High-Retention Output</span>
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-white/75">
              Every unedited clip goes through a structured CapCut PC post-production pipeline designed to turn raw camera footage into sharp, ready-to-post vertical content:
            </p>

            <div className="mt-5 space-y-3">
              {TRANSFORMATION_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/[0.04] p-3.5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-[#6D001A]/55 text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#F4B8C4]">
                          {item.step}
                        </span>
                        <h4 className="font-heading text-sm font-semibold text-white">
                          {item.title}
                        </h4>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/70">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* "Want the same output? Reach out" CTA Strip */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="gloss-card mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8"
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F4B8C4]">
            Ready for Your Edit?
          </span>
          <h3 className="mt-1 font-heading text-xl font-bold text-white sm:text-2xl">
            Want the same output? Reach out.
          </h3>
          <p className="mt-1 text-sm text-white/70">
            Send your raw Google Drive clips directly via email with your name and submission timestamp.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenEmailModal}
          className="btn-gloss-burgundy inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
        >
          <Mail className="h-4 w-4" />
          <span>Send Email</span>
        </button>
      </motion.div>
    </>
  );
}

export default function PortfolioSection() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState(fallbackPortfolioData.items);
  const [comparison, setComparison] = useState(fallbackPortfolioData.comparison);
  const [selectedProject, setSelectedProject] = useState(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || '';
    let active = true;

    axios
      .get(`${apiBase}/api/portfolio`, { timeout: 4000 })
      .then((res) => {
        if (!active || !res.data?.items) return;
        setItems(res.data.items);
        if (res.data.comparison) setComparison(res.data.comparison);
      })
      .catch(() => {
        // Keep local fallback portfolio data if backend isn't running
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = items.filter((item) =>
    filter === 'all' ? true : item.category === filter
  );

  return (
    <section id="portfolio" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="gloss-pill inline-block rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
            Real Delivered Edits
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
            Recent Video Edits &amp;{' '}
            <span className="text-gradient-burgundy">Creator Showcases</span>
          </h2>
          <p className="mt-4 text-base text-white/70">
            Delivered edits produced on CapCut PC for creators and brands. Hover to preview or click any project to inspect specifications and workflow breakdown.
          </p>
        </motion.div>

        {/* Filter Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <div
            className="gloss-card inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl p-1.5"
            role="tablist"
            aria-label="Portfolio category filters"
          >
            {FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === tab.id
                    ? 'btn-gloss-burgundy'
                    : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((project) => (
            <PortfolioCard
              key={project.id}
              project={project}
              onOpen={setSelectedProject}
            />
          ))}
        </div>

        {/* Side-by-Side Raw vs Master Comparison + "Want the same output? Reach out." */}
        <ComparisonShowcase
          comparison={comparison}
          onOpenEmailModal={() => setEmailModalOpen(true)}
        />
      </div>

      {/* Lazy-Loaded Video Lightbox Modal */}
      {selectedProject && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
            </div>
          }
        >
          <VideoLightbox
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </Suspense>
      )}

      {/* Pre-filled "Want the same output? Reach out" Send Email Modal */}
      <SameOutputEmailModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
      />
    </section>
  );
}
