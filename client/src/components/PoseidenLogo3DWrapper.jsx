import React, { Component, Suspense, useEffect, useRef, useState } from 'react';

const LazyPoseidenLogo3D = React.lazy(() => import('./PoseidenLogo3D'));

class LogoErrorBoundary extends Component {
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

function StaticLogoFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <img
        src="/assets/images/poseiden_logo_transparent.png"
        alt="Poseiden Edits official studio emblem"
        className="h-44 w-44 object-contain sm:h-52 sm:w-52"
      />
    </div>
  );
}

function LogoLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs text-white/60">Loading 3D emblem...</span>
    </div>
  );
}

export default function PoseidenLogo3DWrapper() {
  const hostRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setUseStaticFallback(true);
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
    return <StaticLogoFallback />;
  }

  return (
    <div ref={hostRef} className="h-full w-full">
      {inView ? (
        <LogoErrorBoundary fallback={<StaticLogoFallback />}>
          <Suspense fallback={<LogoLoader />}>
            <LazyPoseidenLogo3D />
          </Suspense>
        </LogoErrorBoundary>
      ) : (
        <StaticLogoFallback />
      )}
    </div>
  );
}
