import React, { useEffect } from 'react';
import { X, CheckCircle2, MessageCircle, Sparkles } from 'lucide-react';

export default function ProjectModal({ project, onClose, playTone }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!project) return null;

  return (
    <div className="project-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="project-modal-container" onClick={(e) => e.stopPropagation()}>
        <button 
          className="modal-close-btn" 
          onClick={onClose} 
          aria-label="Close Project Modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="modal-content-grid">
          {/* Left: Video Player */}
          <div className="modal-media-col">
            <div className="modal-player-box">
              <video
                src={project.videoSrc}
                className="modal-video-element"
                controls
                autoPlay
                playsInline
                loop
              />
            </div>
          </div>

          {/* Right: Technical Specs & Workflow Breakdown */}
          <div className="modal-info-col">
            <div className="modal-tags">
              {project.tags.map((tag, idx) => (
                <span key={idx} className={idx % 2 === 0 ? "tag tag-cyan" : "tag tag-purple"}>
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="modal-project-title">{project.title}</h3>
            <p className="modal-project-desc">{project.description}</p>

            {/* Specifications Table */}
            <div className="modal-specs-box">
              <h5 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">
                Editing Specifications
              </h5>
              <div className="specs-grid">
                <div className="spec-item">
                  <span className="spec-label">Primary Software</span>
                  <span className="spec-val font-semibold text-cyan-400">{project.specs.software}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Resolution &amp; FPS</span>
                  <span className="spec-val font-semibold text-white">{project.specs.resolution}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Aspect Ratio</span>
                  <span className="spec-val font-semibold text-white">{project.specs.aspect}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Package Tier</span>
                  <span className="spec-val font-semibold text-emerald-400">{project.priceRange}</span>
                </div>
              </div>
            </div>

            {/* Key Techniques Used */}
            <div className="modal-techniques">
              <h5 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-2">
                Key Techniques Applied
              </h5>
              <ul className="techniques-list">
                {project.techniques.map((tech, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Order Button */}
            <div className="modal-footer-cta mt-4">
              <a
                href={`https://wa.me/919025969792?text=${encodeURIComponent(`Hi Sajil! I saw your recent edit "${project.title}" (${project.priceRange}) and would like to get a similar edit done for my project.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-emerald-drive btn-full shadow-glow"
                onClick={() => playTone(680, 'sine', 0.08)}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order This Style on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
