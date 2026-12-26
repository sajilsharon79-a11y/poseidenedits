import React, { Component, Suspense, useEffect, useState } from 'react';
import { Globe, MapPin } from 'lucide-react';

const LazyEarthGlobe = React.lazy(() => import('./EarthGlobe'));

class GlobeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticGlobeFallback({ reason }) {
  return (
    <div className="gloss-card relative flex h-full w-full flex-col items-center justify-center rounded-2xl p-6 text-center">
      <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-[#3D000F] via-[#050102] to-black shadow-burgundy-lg sm:h-56 sm:w-56">
        <Globe className="h-24 w-24 text-white/75" strokeWidth={1.1} />
        <div className="absolute right-6 top-14 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/90 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg">
          <span className="h-2 w-2 rounded-full bg-[#C81E4A] animate-pulse" />
          <span>Tamil Nadu</span>
        </div>
      </div>

      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs text-white/90">
        <MapPin className="h-3.5 w-3.5 text-[#F4B8C4]" />
        <span>Poseiden Edits — Tamil Nadu, India</span>
      </div>
      <p className="mt-2 text-xs text-white/60">
        {reason || 'Editing for creators worldwide'}
      </p>
    </div>
  );
}

function GlobeLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs font-medium text-white/60">
        Loading 3D Studio Globe...
      </span>
    </div>
  );
}

export default function HeroGlobeWrapper() {
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setUseStaticFallback(true);
      setFallbackReason('Reduced motion enabled — Editing for creators worldwide');
      return;
    }

    if (
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        (navigator.deviceMemory && navigator.deviceMemory <= 2))
    ) {
      setUseStaticFallback(true);
      setFallbackReason('Lightweight view active — Editing for creators worldwide');
      return;
    }

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setUseStaticFallback(true);
        setFallbackReason('Editing for creators worldwide');
      }
    } catch {
      setUseStaticFallback(true);
      setFallbackReason('Editing for creators worldwide');
    }
  }, []);

  if (useStaticFallback) {
    return <StaticGlobeFallback reason={fallbackReason} />;
  }

  return (
    <GlobeErrorBoundary fallback={<StaticGlobeFallback />}>
      <Suspense fallback={<GlobeLoader />}>
        <LazyEarthGlobe />
      </Suspense>
    </GlobeErrorBoundary>
  );
}
