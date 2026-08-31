import React, { useState } from 'react';
import SpotlightCursor from './components/SpotlightCursor';
import Navbar from './components/Navbar';
import IntroHero from './components/IntroHero';
import AboutSection from './components/AboutSection';
import PricingSection from './components/PricingSection';
import ShowcaseSection from './components/ShowcaseSection';
import CapCutStudioSection from './components/CapCutStudioSection';
import ComparisonSection from './components/ComparisonSection';
import EstimatorSection from './components/EstimatorSection';
import TestimonialsSection from './components/TestimonialsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ProjectModal from './components/ProjectModal';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useScrollSpy } from './hooks/useScrollSpy';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTier, setSelectedTier] = useState(null);

  const { soundEnabled, toggleSound, playTone, playWhoosh, toastMsg } = useSoundEffects();
  const activeSection = useScrollSpy([
    'intro',
    'about',
    'pricing',
    'showcase',
    'why-capcut',
    'comparison',
    'estimator',
    'contact'
  ]);

  const handleSelectTier = (tier) => {
    setSelectedTier(tier);
    const estimatorEl = document.getElementById('estimator');
    if (estimatorEl) {
      estimatorEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-dark text-slate-100 min-h-screen relative selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Dynamic Spotlight & Ambient Glow */}
      <SpotlightCursor />

      {/* Main Sticky Navbar */}
      <Navbar
        activeSection={activeSection}
        playTone={playTone}
      />

      <main className="relative z-10">
        {/* 1. Premier Brand Intro Hero Section */}
        <IntroHero playTone={playTone} playWhoosh={playWhoosh} />

        {/* 2. About Sajil Sharon */}
        <AboutSection playTone={playTone} playWhoosh={playWhoosh} />

        {/* 3. Pricing Packages (₹350 - ₹2,000) */}
        <PricingSection
          onSelectTier={handleSelectTier}
          playTone={playTone}
          playWhoosh={playWhoosh}
        />

        {/* 4. Recent Edits Showcase (3 Real Videos + Drive Link) */}
        <ShowcaseSection
          onOpenProject={setSelectedProject}
          playTone={playTone}
          playWhoosh={playWhoosh}
        />

        {/* 5. CapCut PC Studio Precision */}
        <CapCutStudioSection playTone={playTone} />

        {/* 6. Raw Camera Footage vs Graded Master */}
        <ComparisonSection playTone={playTone} />

        {/* 7. Interactive Rate Estimator */}
        <EstimatorSection
          selectedTier={selectedTier}
          playTone={playTone}
        />

        {/* 8. Client Testimonials & Reviews */}
        <TestimonialsSection playTone={playTone} playWhoosh={playWhoosh} />

        {/* 9. Contact & Booking Section */}
        <ContactSection playTone={playTone} playWhoosh={playWhoosh} />
      </main>

      {/* 10. Footer */}
      <Footer playTone={playTone} />

      {/* Fullscreen Video Inspection Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          playTone={playTone}
        />
      )}
    </div>
  );
}
