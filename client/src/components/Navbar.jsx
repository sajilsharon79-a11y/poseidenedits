import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { href: '#opening', label: 'Start' },
  { href: '#home', label: 'Studio' },
  { href: '#services', label: 'Services' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/20 bg-black/55 backdrop-blur-2xl shadow-[0_12px_40px_rgba(109,0,26,0.32)]'
          : 'border-b border-white/10 bg-black/25 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo (name link below opens password-protected admin portal) */}
        <div className="flex items-center gap-3">
          <a
            href="#opening"
            className="rounded-xl focus-visible:outline-none"
            aria-label="Poseiden Edits Home"
          >
            <img
              src="/assets/images/poseiden_logo_transparent.png"
              alt="Poseiden Edits logo"
              className="h-9 w-9 object-contain drop-shadow-[0_0_12px_rgba(200,30,74,0.55)]"
            />
          </a>
          <div className="flex flex-col">
            <a
              href="#opening"
              className="font-heading text-base font-bold tracking-tight text-white transition-colors hover:text-[#F4B8C4] focus-visible:outline-none sm:text-lg"
            >
              Poseiden Edits
            </a>
            <div className="text-[11px] font-medium text-[#F4B8C4]">
              <Link
                to="/admin"
                className="cursor-pointer transition-colors hover:text-white focus-visible:outline-none"
              >
                By Sajil
              </Link>
              <span> • CapCut PC</span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/75 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Hire Me CTA + Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            className="btn-gloss-burgundy hidden items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold sm:inline-flex"
          >
            <span>Hire Me</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="gloss-pill inline-flex h-10 w-10 items-center justify-center rounded-xl text-white transition md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/15 bg-black/80 px-4 pb-6 pt-4 backdrop-blur-2xl md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-base font-medium text-white/85 transition hover:bg-[#6D001A]/35 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="btn-gloss-burgundy mt-2 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
            >
              <span>Hire Me</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
