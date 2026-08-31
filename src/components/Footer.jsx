import React from 'react';
import { MessageCircle, Mail, MapPin } from 'lucide-react';

export default function Footer({ playTone }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="flex items-center gap-3">
              <div className="logo-avatar-wrap">
                <img 
                  src="/assets/images/poseiden_logo_transparent.png" 
                  alt="Poseiden Edits" 
                  className="nav-avatar-img" 
                />
              </div>
              <span className="text-white font-bold tracking-tight text-lg">POSEIDEN EDITS</span>
            </div>
            <p className="footer-tagline">
              Poseiden Edits — Video Editing by Sajil specializing in budget-friendly, high-retention social media content and commercial edits powered by CapCut Desktop (PC).
            </p>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-heading">Navigation</h5>
            <ul className="footer-links">
              <li><a href="#intro" onClick={() => playTone(500, 'sine', 0.03)}>Intro &amp; Brand</a></li>
              <li><a href="#about" onClick={() => playTone(500, 'sine', 0.03)}>About Sajil</a></li>
              <li><a href="#pricing" onClick={() => playTone(500, 'sine', 0.03)}>Rates (₹350-₹2000)</a></li>
              <li><a href="#showcase" onClick={() => playTone(500, 'sine', 0.03)}>Recent Edits</a></li>
              <li><a href="#estimator" onClick={() => playTone(500, 'sine', 0.03)}>Rate Estimator</a></li>
              <li><a href="#contact" onClick={() => playTone(500, 'sine', 0.03)}>Contact</a></li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-heading">Budget Packages</h5>
            <ul className="footer-links">
              <li><span>Starter Edit (₹350 - ₹500)</span></li>
              <li><span>Viral Reel Polish (₹750 - ₹950)</span></li>
              <li><span>Brand Promo / Ad (₹1,250 - ₹1,500)</span></li>
              <li><span>Event / Master (₹1,800 - ₹2,000)</span></li>
              <li><span>Monthly Bulk Retainers</span></li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h5 className="footer-heading">Direct Connect</h5>
            <div className="footer-socials">
              <a
                href="https://wa.me/919025969792"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-btn"
                title="WhatsApp Chat"
                onClick={() => playTone(680, 'sine', 0.05)}
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="mailto:sajilsharon78@gmail.com"
                className="social-icon-btn"
                title="Email Sajil"
                onClick={() => playTone(600, 'sine', 0.05)}
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <div className="footer-location text-xs text-slate-400 mt-3 flex items-center">
              <MapPin className="w-3.5 h-3.5 text-cyan-400 mr-1 shrink-0" />
              <span>Ketti, Ooty, India</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright">
            © <span>{currentYear}</span> Poseiden Edits • Sajil Sharon. Budget-friendly video editing from ₹350.
          </div>
          <div className="footer-badge">
            <span className="dot-cyan"></span>
            <span>Powered by CapCut PC Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
