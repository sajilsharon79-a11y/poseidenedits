import React from 'react';
import { Mail, Instagram, Linkedin, FolderOpen, MapPin } from 'lucide-react';
import { GOOGLE_DRIVE_PORTFOLIO_URL } from '../data/fallbackPortfolio';

const INSTAGRAM_URL = 'https://www.instagram.com/throttle_specter/';
const LINKEDIN_URL =
  'https://www.linkedin.com/in/sajil-sharon-?utm_source=share_via&utm_content=profile&utm_medium=member_android';

export default function Footer() {
  return (
    <footer className="border-t border-white/15 bg-black/50 py-12 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-5">
            <a href="#opening" className="inline-flex items-center gap-3">
              <img
                src="/assets/images/poseiden_logo_transparent.png"
                alt="Poseiden Edits logo"
                className="h-9 w-9 object-contain drop-shadow-[0_0_10px_rgba(200,30,74,0.45)]"
              />
              <span className="font-heading text-lg font-bold text-white">
                Poseiden Edits
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              High-retention video editing by Sajil specializing in Instagram Reels, brand promos, and 4K live camera event shoots powered by CapCut Desktop (PC).
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="font-heading text-sm font-semibold text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li>
                <a href="#opening" className="transition hover:text-[#F4B8C4]">
                  Home
                </a>
              </li>
              <li>
                <a href="#services" className="transition hover:text-[#F4B8C4]">
                  Services
                </a>
              </li>
              <li>
                <a href="#portfolio" className="transition hover:text-[#F4B8C4]">
                  Portfolio
                </a>
              </li>
              <li>
                <a href="#about" className="transition hover:text-[#F4B8C4]">
                  About
                </a>
              </li>
              <li>
                <a href="#contact" className="transition hover:text-[#F4B8C4]">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Connect (Email, Instagram, LinkedIn, Drive — No WhatsApp) */}
          <div className="md:col-span-4">
            <h4 className="font-heading text-sm font-semibold text-white">
              Direct Connect
            </h4>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="mailto:sajilsharon79@gmail.com"
                aria-label="Email Sajil"
                className="btn-gloss-dark inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram throttle_specter"
                className="btn-gloss-dark inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Sajil Sharon"
                className="btn-gloss-dark inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={GOOGLE_DRIVE_PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Drive Portfolio"
                className="btn-gloss-dark inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
              >
                <FolderOpen className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-white/65">
              <MapPin className="h-3.5 w-3.5 text-[#F4B8C4]" />
              <span>Tamil Nadu, India</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© 2026 Poseiden Edits. All rights reserved.</p>
          <p className="font-mono text-white/60">
            Powered by CapCut PC Studio • Tamil Nadu, India
          </p>
        </div>
      </div>
    </footer>
  );
}
