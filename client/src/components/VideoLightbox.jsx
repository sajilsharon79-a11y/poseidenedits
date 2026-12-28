import React, { useEffect } from 'react';
import { X, CheckCircle2, ArrowRight, Film } from 'lucide-react';

export default function VideoLightbox({ project, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      aria-label={project.title}
    >
      <div
        className="gloss-card relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video preview"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] text-white transition hover:bg-[#6D001A]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-8 md:grid-cols-12">
          {/* Direct Video Player — No Logo Poster */}
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-black shadow-burgundy">
              <video
                src={project.videoUrl}
                controls
                autoPlay
                playsInline
                loop
                className="aspect-[9/14] w-full object-contain bg-black"
              />
            </div>
          </div>

          {/* Technical Breakdown */}
          <div className="flex flex-col justify-between md:col-span-7">
            <div>
              <div className="flex flex-wrap gap-2">
                {(project.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/20 bg-[#6D001A]/45 px-2.5 py-0.5 text-xs font-medium text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h3
                id="lightbox-title"
                className="mt-4 font-heading text-2xl font-bold text-white"
              >
                {project.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {project.description}
              </p>

              {/* Specs Grid */}
              <div className="mt-6 rounded-xl border border-white/15 bg-black/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/65">
                  <Film className="h-3.5 w-3.5 text-[#F4B8C4]" />
                  <span>Editing Specifications</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-white/55">Software</div>
                    <div className="font-semibold text-[#F4B8C4]">
                      {project.specs?.software}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-white/55">Resolution &amp; FPS</div>
                    <div className="font-semibold text-white">
                      {project.specs?.resolution}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-white/55">Aspect Ratio</div>
                    <div className="font-semibold text-white">
                      {project.specs?.aspect}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-white/55">Turnaround</div>
                    <div className="font-semibold text-white">
                      {project.specs?.turnaround}
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Techniques */}
              <div className="mt-6">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/65">
                  Key Techniques Applied
                </div>
                <ul className="space-y-2">
                  {(project.techniques || []).map((tech) => (
                    <li
                      key={tech}
                      className="flex items-start gap-2 text-xs text-white/80 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C81E4A]" />
                      <span>{tech}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <a
                href="#contact"
                onClick={onClose}
                className="btn-gloss-burgundy inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <span>Request a Similar Edit</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
