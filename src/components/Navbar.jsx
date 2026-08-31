import React, { useState, useEffect } from 'react';
import { MessageCircle, Menu, X } from 'lucide-react';

export default function Navbar({ activeSection, playTone }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: "#intro", label: "Home", id: "intro" },
    { href: "#about", label: "About Sajil", id: "about" },
    { href: "#pricing", label: "Rates (₹350-₹2000)", id: "pricing" },
    { href: "#showcase", label: "Recent Edits", id: "showcase" },
    { href: "#why-capcut", label: "CapCut PC Studio", id: "why-capcut" },
    { href: "#comparison", label: "Before/After", id: "comparison" },
    { href: "#estimator", label: "Rate Estimator", id: "estimator" },
    { href: "#contact", label: "Contact", id: "contact" }
  ];

  return (
    <header className={`sticky-header ${scrolled ? 'scrolled' : ''}`} id="navbar">
      <div className="header-container">
        {/* Brand Title (Text Only) */}
        <a 
          href="#intro" 
          className="brand-logo"
          onClick={() => playTone && playTone(600, 'sine', 0.05)}
        >
          <div className="brand-text">
            <span className="brand-name">POSEIDEN EDITS</span>
            <span className="brand-tag">
              <span className="dot-live"></span>
              By Sajil • CapCut PC Specialist
            </span>
          </div>
        </a>

        {/* Center Desktop Nav Menu */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              className={`nav-link ${activeSection === link.id ? 'active' : ''}`}
              onClick={() => playTone && playTone(540, 'sine', 0.04)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Header Action Button */}
        <div className="header-actions">
          <a 
            href="https://wa.me/919025969792" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="btn btn-primary btn-sm header-cta"
            onClick={() => playTone && playTone(700, 'sine', 0.06)}
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Sajil</span>
          </a>

          {/* Mobile Menu Hamburger Button */}
          <button 
            id="mobileMenuBtn" 
            className="mobile-menu-btn" 
            aria-label="Toggle Navigation Menu"
            onClick={() => {
              if (playTone) playTone(480, 'sine', 0.05);
              setMobileMenuOpen(!mobileMenuOpen);
            }}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div id="mobileDrawer" className={`mobile-drawer ${mobileMenuOpen ? '' : 'hidden'}`}>
        <div className="mobile-drawer-content">
          {navLinks.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-nav-link"
              onClick={() => {
                if (playTone) playTone(540, 'sine', 0.04);
                setMobileMenuOpen(false);
              }}
            >
              {link.label}
            </a>
          ))}
          <div className="mobile-drawer-footer">
            <a 
              href="https://wa.me/919025969792" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-primary btn-full"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>Chat on WhatsApp (+91 9025969792)</span>
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
