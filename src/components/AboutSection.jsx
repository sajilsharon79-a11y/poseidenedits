import React from 'react';
import { Sparkles, MapPin, Monitor, Layers, Clock, Zap, CheckCircle2, MessageCircle, PlayCircle } from 'lucide-react';

export default function AboutSection({ playTone, playWhoosh }) {
  return (
    <section id="about" className="section-py intro-about-section">
      <div className="container">
        <div className="about-card-wrapper">
          <div className="about-grid">
            {/* Left: Real Photo Card */}
            <div className="about-photo-col">
              <div className="about-photo-frame">
                <img 
                  src="assets/images/sajil_sharon.jpg" 
                  alt="Sajil Sharon - Video Editor" 
                  className="about-real-photo" 
                />
                <div className="photo-overlay-badge">
                  <span className="dot-live"></span>
                  <span>Available for New Projects</span>
                </div>
              </div>
              <div className="about-quick-specs">
                <div className="quick-spec-item">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span>Ketti, Ooty, India</span>
                </div>
                <div className="quick-spec-item">
                  <Monitor className="w-4 h-4 text-purple-400" />
                  <span>CapCut PC Desktop</span>
                </div>
              </div>
            </div>

            {/* Right: Bio & Experience Column */}
            <div className="about-text-col">
              <div className="eyebrow-tag">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>ABOUT THE CREATOR</span>
              </div>

              <h2 className="about-title">
                Hi, I'm <span className="gradient-text">Sajil Sharon</span> — The Editor Behind Poseiden Edits
              </h2>

              <p className="about-bio-lead">
                I am an experienced video editor specializing in modern social media reels, commercial ads, and live camera video shoots powered by <span className="highlight-cyan">CapCut Desktop (PC)</span>.
              </p>

              <p className="about-bio-text">
                My mission with <strong>Poseiden Edits</strong> is to provide creators, influencers, and brands with agency-grade visual pacing, punchy sound design, and cinematic color grading without the expensive agency price tag. Every project is crafted with creator-friendly budgets from <strong className="text-emerald-400">₹350 to ₹2,000</strong>.
              </p>

              {/* Core Skill Pills Grid */}
              <div className="about-info-grid">
                <div className="info-pill">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <div>
                    <div className="info-label">Primary Suite</div>
                    <div className="info-val">CapCut PC Studio</div>
                  </div>
                </div>

                <div className="info-pill">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="info-label">Turnaround Speed</div>
                    <div className="info-val">24 – 48 Hours</div>
                  </div>
                </div>

                <div className="info-pill">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <div>
                    <div className="info-label">Rate Scale</div>
                    <div className="info-val">₹350 – ₹2,000 / Video</div>
                  </div>
                </div>

                <div className="info-pill">
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="info-label">Revision Policy</div>
                    <div className="info-val">100% Client Satisfaction</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="about-cta-row">
                <a 
                  href="https://wa.me/919025969792" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-emerald-drive btn-md"
                  onClick={() => playTone(680, 'sine', 0.08)}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Sajil (+91 9025969792)</span>
                </a>
                <a 
                  href="#showcase" 
                  className="btn btn-glass btn-md"
                  onClick={() => playWhoosh()}
                >
                  <PlayCircle className="w-4 h-4 text-cyan-400" />
                  <span>View Recent Edits</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
