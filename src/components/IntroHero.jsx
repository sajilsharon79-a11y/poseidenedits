import React from 'react';
import { UserCheck, CheckCircle2, PlayCircle, MessageCircle, User, Sparkles, Zap } from 'lucide-react';
import { useParallaxTilt } from '../hooks/useParallaxTilt';

export default function IntroHero({ playTone, playWhoosh }) {
  const { tiltStyle, handleMouseMove, handleMouseLeave } = useParallaxTilt(14);

  const handleCardClick = () => {
    playWhoosh();
    const showcaseSection = document.getElementById('showcase');
    if (showcaseSection) {
      showcaseSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="intro" className="hero-section intro-hero-section">
      <div className="hero-bg-lights">
        <div className="light-beam light-cyan"></div>
        <div className="light-beam light-purple"></div>
      </div>

      <div className="container hero-container intro-container">
        {/* Intro Content Column */}
        <div className="hero-content intro-content-col">
          <div className="eyebrow-pill">
            <span className="pill-badge">
              <span className="dot-live"></span>
              POSEIDEN EDITS • OFFICIAL STUDIO
            </span>
            <span className="pill-divider"></span>
            <span className="pill-text">CapCut PC Specialist</span>
          </div>

          <h1 className="hero-title intro-title">
            Welcome to <span className="gradient-text">Poseiden Edits</span>
            <br />
            <span className="hero-subhead">High-Impact Video Editing by Sajil</span>
          </h1>

          <div className="intro-editor-badge">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>Video Editor: <strong className="text-white font-bold">Sajil</strong></span>
            <span className="badge-dot">•</span>
            <span className="text-emerald-400 font-semibold">Budget-Friendly (₹350 – ₹2,000)</span>
          </div>

          <p className="hero-lead">
            Hi, I'm <strong className="text-white font-semibold">Sajil</strong>, the video editor behind <strong className="text-cyan-400 font-semibold">Poseiden Edits</strong> based in <span className="text-cyan-400">Ketti, Ooty</span>. I specialize in fast-paced, high-retention video edits for Instagram Reels, YouTube Shorts, Commercial Product Ads, and 4K Live Camera Shoots using <span className="highlight-cyan">CapCut PC</span>. From frame-accurate sound design and kinetic captions to cinematic color grading, get studio-quality edits starting at just <strong className="text-emerald-400">₹350</strong>.
          </p>

          {/* Key highlights checklist */}
          <div className="hero-features-list">
            <div className="hero-feature-item">
              <CheckCircle2 className="feature-icon" />
              <span>Budget-Friendly: Starting from ₹350 / edit</span>
            </div>
            <div className="hero-feature-item">
              <CheckCircle2 className="feature-icon" />
              <span>Smooth Keyframe Transitions &amp; Curves</span>
            </div>
            <div className="hero-feature-item">
              <CheckCircle2 className="feature-icon" />
              <span>Kinetic Animated Captions &amp; Sound FX</span>
            </div>
            <div className="hero-feature-item">
              <CheckCircle2 className="feature-icon" />
              <span>Fast 24–48h Turnaround Guarantee</span>
            </div>
          </div>

          {/* Hero Action Buttons */}
          <div className="hero-actions">
            <a 
              href="#showcase" 
              className="btn btn-primary btn-lg shadow-glow"
              onClick={() => playWhoosh()}
            >
              <PlayCircle className="w-5 h-5" />
              <span>Watch Recent Edits</span>
            </a>
            <a 
              href="https://wa.me/919025969792" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-emerald-drive btn-lg"
              onClick={() => playTone(680, 'sine', 0.08)}
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp Sajil (+91 9025969792)</span>
            </a>
          </div>

          {/* Social Proof & Key Metrics */}
          <div className="hero-metrics-grid">
            <div className="metric-card">
              <div className="metric-value text-emerald-400">₹350</div>
              <div className="metric-label">Starting Price</div>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-card">
              <div className="metric-value">24–48h</div>
              <div className="metric-label">Turnaround</div>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-card">
              <div className="metric-value">100+</div>
              <div className="metric-label">Edits Delivered</div>
            </div>
            <div className="metric-divider"></div>
            <div className="metric-card">
              <div className="metric-value">100%</div>
              <div className="metric-label">Client Satisfaction</div>
            </div>
          </div>
        </div>

        {/* Interactive 3D Poseiden Logo Showcase Card */}
        <div className="hero-visual intro-logo-col">
          <div 
            className="interactive-logo-card" 
            id="interactiveLogoCard"
            style={tiltStyle}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={() => playTone(620, 'triangle', 0.04)}
            onClick={handleCardClick}
            role="button"
            tabIndex={0}
            aria-label="Interactive 3D Poseiden Edits Logo Card"
          >
            <div className="card-ambient-backdrop"></div>
            <div className="card-shine-glare" id="cardGlare"></div>

            <div className="logo-emblem-wrap">
              <img 
                src="/assets/images/poseiden_logo_transparent.png" 
                alt="Poseiden Edits Logo Emblem" 
                className="interactive-emblem-img" 
              />
            </div>

            {/* Floating Interactive Information Pills */}
            <div className="floating-emblem-pill pill-editor">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sajil • Video Editor</span>
            </div>

            <div className="floating-emblem-pill pill-software">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>CapCut PC Specialist</span>
            </div>

            <div className="floating-emblem-pill pill-pricing">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>₹350 – ₹2,000</span>
            </div>

            <div className="card-bottom-hint">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Interactive 3D Card • Move Cursor to Tilt</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
