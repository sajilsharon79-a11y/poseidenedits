import React, { Component, Suspense, useEffect, useState } from 'react';
import Tilt3DCard from './Tilt3DCard';

const LazySajilAvatar3D = React.lazy(() => import('./SajilAvatar3D'));
const GLB_PATH = '/assets/models/sajil_avatar.glb';

class AvatarErrorBoundary extends Component {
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

function Portrait3DFallback() {
  return (
    <Tilt3DCard maxTilt={10} glareOpacity={0} className="h-full w-full">
      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-black">
        <img
          src="/assets/images/sajil_sharon.jpg"
          alt="Sajil Sharon — Video Editor at Poseiden Edits"
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      </div>
    </Tilt3DCard>
  );
}

function AvatarLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#C81E4A]" />
      <span className="text-xs font-medium text-white/60">
        Loading 3D Avatar...
      </span>
    </div>
  );
}

export default function SajilAvatar3DWrapper() {
  const [hasValidGLB, setHasValidGLB] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;

    const checkWebGLAndGLB = async () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (active) setChecked(true);
        return;
      }

      try {
        const testCanvas = document.createElement('canvas');
        const gl =
          testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) {
          if (active) setChecked(true);
          return;
        }

        // Verify a real binary GLB ('glTF' magic header) exists at /assets/models/sajil_avatar.glb
        const res = await fetch(GLB_PATH, {
          headers: { Range: 'bytes=0-3' },
        });
        if (!res.ok) {
          if (active) setChecked(true);
          return;
        }
        const buf = await res.arrayBuffer();
        const header = new TextDecoder().decode(new Uint8Array(buf.slice(0, 4)));
        if (active) {
          setHasValidGLB(header === 'glTF');
          setChecked(true);
        }
      } catch {
        if (active) setChecked(true);
      }
    };

    checkWebGLAndGLB();
    return () => {
      active = false;
    };
  }, []);

  if (!checked) {
    return <Portrait3DFallback />;
  }

  if (!hasValidGLB) {
    return <Portrait3DFallback />;
  }

  return (
    <AvatarErrorBoundary fallback={<Portrait3DFallback />}>
      <Suspense fallback={<AvatarLoader />}>
        <LazySajilAvatar3D modelUrl={GLB_PATH} />
      </Suspense>
    </AvatarErrorBoundary>
  );
}
