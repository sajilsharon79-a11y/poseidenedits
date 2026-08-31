import React, { useState } from 'react';
import { Play, Sparkles, FolderOpen, ExternalLink, MessageCircle, Film } from 'lucide-react';
import { projectsData, GOOGLE_DRIVE_PORTFOLIO_URL } from '../data/projectsData';

export default function ShowcaseSection({ onOpenProject, playTone, playWhoosh }) {
  const [filter, setFilter] = useState('all');

  const filteredProjects = projectsData.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'reels') return p.category === 'reels';
    if (filter === 'commercial') return p.category === 'commercial';
    if (filter === 'hospitality') return p.category === 'hospitality';
    return true;
  });

  return (
    <section id="showcase" className="section-py showcase-section">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <div className="eyebrow-tag">
            <Film className="w-3.5 h-3.5 text-cyan-400" />
            <span>REAL DELIVERED EDITS</span>
          </div>
          <h2 className="section-title">
            Recent Video Edits &amp; <span className="gradient-text">Creator Showcases</span>
          </h2>
          <p className="section-subtitle">
            Authentic edits produced on CapCut PC for creators and brands. Click any project to inspect technical specifications and full workflow breakdown.
          </p>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="filter-tabs-container">
          <div className="filter-tabs" role="tablist">
            <button
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => {
                playTone(550, 'sine', 0.04);
                setFilter('all');
              }}
            >
              <span>All Edits (3)</span>
            </button>

            <button
              className={`filter-tab ${filter === 'reels' ? 'active' : ''}`}
              onClick={() => {
                playTone(550, 'sine', 0.04);
                setFilter('reels');
              }}
            >
              <span>Shorts &amp; Reels</span>
            </button>

            <button
              className={`filter-tab ${filter === 'commercial' ? 'active' : ''}`}
              onClick={() => {
                playTone(550, 'sine', 0.04);
                setFilter('commercial');
              }}
            >
              <span>Product Speedrun</span>
            </button>

            <button
              className={`filter-tab ${filter === 'hospitality' ? 'active' : ''}`}
              onClick={() => {
                playTone(550, 'sine', 0.04);
                setFilter('hospitality');
              }}
            >
              <span>Live Shoot Video</span>
            </button>

            {/* Direct Google Drive Link Tab */}
            <a
              href={GOOGLE_DRIVE_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="filter-tab tab-drive-highlight"
              title="Open Google Drive Portfolio"
              onClick={() => playTone(680, 'sine', 0.06)}
            >
              <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>Best Edits Drive</span>
              <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
            </a>
          </div>
        </div>

        {/* 3-Card Compact Responsive Grid */}
        <div className="showcase-grid">
          {filteredProjects.map(project => (
            <div
              key={project.id}
              className="showcase-card group"
              onClick={() => {
                playWhoosh();
                onOpenProject(project);
              }}
            >
              <div className="showcase-media-container format-compact">
                <video
                  src={project.videoSrc}
                  className="showcase-video"
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="metadata"
                />
                <div className="media-overlay">
                  <div className="media-play-indicator">
                    <Play className="w-5 h-5 fill-white text-white translate-x-0.5" />
                  </div>
                </div>

                <div className="card-floating-badge">
                  <span className="price-pill">{project.priceRange}</span>
                </div>
              </div>

              <div className="showcase-card-body">
                <div className="card-tags-row">
                  {project.tags.slice(0, 2).map((tag, idx) => (
                    <span key={idx} className="card-tag">{tag}</span>
                  ))}
                </div>
                <h3 className="card-title">{project.title}</h3>
                <p className="card-subtitle">{project.subtitle}</p>

                <div className="card-footer-action">
                  <span className="text-cyan-400 text-xs font-semibold flex items-center gap-1 group-hover:underline">
                    <span>Inspect Specs &amp; Breakdown</span>
                    <Sparkles className="w-3 h-3" />
                  </span>
                  <span className="text-slate-400 text-xs font-mono">CapCut PC</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Callout Banner */}
        <div className="showcase-bottom-banner">
          <div className="banner-text-group">
            <div className="banner-tag">
              <FolderOpen className="w-4 h-4 text-cyan-400" />
              <span>EXPLORE GOOGLE DRIVE ARCHIVE</span>
            </div>
            <h4 className="banner-title">Check Out My Best Edits on Google Drive</h4>
            <p className="banner-desc">
              Browse original master exports, raw cut comparisons, and vertical video reels directly on Google Drive.
            </p>
          </div>

          <div className="banner-actions-group">
            <a
              href={GOOGLE_DRIVE_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-drive-primary btn-md shadow-glow"
              onClick={() => playTone(720, 'sine', 0.08)}
            >
              <FolderOpen className="w-4 h-4" />
              <span>Check Out My Best Edits</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href="https://wa.me/919025969792"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-emerald-drive btn-md"
              onClick={() => playTone(680, 'sine', 0.08)}
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Sajil</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
