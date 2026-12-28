import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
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
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function StaticGlobeFallback({ reason }) {
  return (
    <div className="gloss-card relative flex h-full w-full flex-col items-center justify-center rounded-2xl p-6 text-center">
      <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-[#3D000F] via-[#050102] to-black sm:h-56 sm:w-56">
        <Globe className="h-24 w-24 text-white/75" strokeWidth={1.1} />
        <div className="absolute right-6 top-14 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/90 px-2.5 py-1 text-[11px] font-medium text-white">
          <span className="h-2 w-2 rounded-full bg-[#C81E4A]" />
          <span>Tamil Nadu</span>
        </div>
      </div>
      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs text-white/90">
        <MapPin className="h-3.5 w-3.5 text-[#F4B8C4]" />
        <span>Poseiden Edits — Tamil Nadu, India</span>
      </div>
      <p className="mt-2 text-xs text-white/60">
        {reason || 'Editing for creators and brands'}
      </p>
    </div>
  );
}

function GlobeLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs text-white/60">Loading 3D globe...</span>
    </div>
  );
}

export default function HeroGlobeWrapper() {
  const hostRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setUseStaticFallback(true);
      setFallbackReason('Reduced motion enabled');
      return;
    }
    if (
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        (navigator.deviceMemory && navigator.deviceMemory <= 2))
    ) {
      setUseStaticFallback(true);
      setFallbackReason('Lightweight view active');
      return;
    }
    try {
      const testCanvas = document.createElement('canvas');
      if (!testCanvas.getContext('webgl2') && !testCanvas.getContext('webgl')) {
        setUseStaticFallback(true);
        return;
      }
    } catch {
      setUseStaticFallback(true);
      return;
    }

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: '250px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (useStaticFallback) {
    return <StaticGlobeFallback reason={fallbackReason} />;
  }

  return (
    <div ref={hostRef} className="h-full w-full">
      {inView ? (
        <GlobeErrorBoundary fallback={<StaticGlobeFallback />}>
          <Suspense fallback={<GlobeLoader />}>
            <LazyEarthGlobe />
          </Suspense>
        </GlobeErrorBoundary>
      ) : (
        <StaticGlobeFallback />
      )}
    </div>
  );
}
