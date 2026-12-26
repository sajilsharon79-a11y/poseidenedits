import React, { Component, Suspense, useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';

const LazyDriveVault3D = React.lazy(() => import('./DriveVault3D'));

class DriveErrorBoundary extends Component {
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

function StaticDriveFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <div className="flex h-40 w-40 items-center justify-center rounded-3xl border border-white/25 bg-gradient-to-br from-[#6D001A]/70 via-black to-[#3D000F] shadow-burgundy-lg">
        <FolderOpen className="h-16 w-16 text-white" strokeWidth={1.5} />
      </div>
    </div>
  );
}

function DriveLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs font-medium text-white/60">
        Loading 3D Drive Vault...
      </span>
    </div>
  );
}

export default function DriveVault3DWrapper({ activeFolder, onOpenDrive }) {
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
    return <StaticDriveFallback />;
  }

  return (
    <DriveErrorBoundary fallback={<StaticDriveFallback />}>
      <Suspense fallback={<DriveLoader />}>
        <LazyDriveVault3D
          activeFolder={activeFolder}
          onOpenDrive={onOpenDrive}
        />
      </Suspense>
    </DriveErrorBoundary>
  );
}
