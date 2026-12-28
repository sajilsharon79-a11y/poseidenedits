import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import LiveGlossBackdrop from './components/LiveGlossBackdrop';
import Navbar from './components/Navbar';
import OpeningMotionIntro from './components/OpeningMotionIntro';
import HeroSection from './components/HeroSection';
import UniqueIntroSection from './components/UniqueIntroSection';
import ServicesSection from './components/ServicesSection';
import PortfolioSection from './components/PortfolioSection';
import DriveArchiveSection from './components/DriveArchiveSection';
import ProcessSection from './components/ProcessSection';
import AboutSection from './components/AboutSection';
import StatsSection from './components/StatsSection';
import ReviewsSection from './components/ReviewsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ReviewFormPage from './pages/ReviewFormPage';
import AdminReviewsPage from './pages/AdminReviewsPage';
import AdminPlatformPage from './pages/AdminPlatformPage';

function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return null;
}

function HomePage() {
  return (
    <div className="relative min-h-screen bg-transparent text-white">
      <LiveGlossBackdrop />

      <div className="relative z-10">
        <Navbar />

        <main>
          <OpeningMotionIntro />
          <HeroSection />
          <UniqueIntroSection />
          <ServicesSection />
          <div className="cv-auto"><PortfolioSection /></div>
          <div className="cv-auto"><DriveArchiveSection /></div>
          <div className="cv-auto"><ProcessSection /></div>
          <div className="cv-auto"><AboutSection /></div>
          <div className="cv-auto"><StatsSection /></div>
          <div className="cv-auto"><ReviewsSection /></div>
          <div className="cv-auto"><ContactSection /></div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/review" element={<ReviewFormPage />} />
        <Route path="/admin" element={<AdminPlatformPage defaultTab="overview" />} />
        <Route path="/admin/reviews" element={<AdminReviewsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
