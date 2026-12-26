import React, { Component, Suspense, useEffect, useState } from 'react';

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
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticLogoFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <img
        src="/assets/images/poseiden_logo_transparent.png"
        alt="Poseiden Edits official studio emblem"
        className="h-44 w-44 object-contain drop-shadow-[0_0_32px_rgba(200,30,74,0.65)] sm:h-52 sm:w-52"
      />
    </div>
  );
}

function LogoLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs font-medium text-white/60">
        Generating 3D Emblem...
      </span>
    </div>
  );
}

export default function PoseidenLogo3DWrapper() {
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setUseStaticFallback(true);
      return;
    }
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) setUseStaticFallback(true);
    } catch {
      setUseStaticFallback(true);
    }
  }, []);

  if (useStaticFallback) {
    return <StaticLogoFallback />;
  }

  return (
    <LogoErrorBoundary fallback={<StaticLogoFallback />}>
      <Suspense fallback={<LogoLoader />}>
        <LazyPoseidenLogo3D />
      </Suspense>
    </LogoErrorBoundary>
  );
}
