import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  buildCoastlineGeometry,
  buildDottedLandGeometry,
  buildGraticuleGeometry,
  createDotSpriteTexture,
  latLonToVector3,
} from '../utils/globeTextures';

// Medium-sized hologram globe radius
const GLOBE_RADIUS = 1.55;

// General Tamil Nadu, India coordinates
const TAMIL_NADU_COORDS = { lat: 11.13, lon: 78.66 };

// Global creator hubs connected via animated hologram arcs
const WORLD_HUBS = [
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
];

/**
 * Translucent 3D Hologram Shell with animated scanlines & Fresnel rim.
 */
function HologramCore({ radius = GLOBE_RADIUS }) {
  const matRef = useRef(null);

  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uBurgundy: { value: new THREE.Color('#9E0B2D') },
          uHighlight: { value: new THREE.Color('#FFFFFF') },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vLocalPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uBurgundy;
          uniform vec3 uHighlight;
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          void main() {
            float viewDot = abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)));
            float fresnel = pow(1.0 - viewDot, 2.2);

            // Fine horizontal hologram scanlines + sweeping pulse wave
            float scanline = 0.5 + 0.5 * sin(vLocalPos.y * 42.0 - uTime * 3.2);
            float sweep = smoothstep(0.18, 0.0, abs(fract(vLocalPos.y * 0.35 - uTime * 0.25) - 0.5));

            vec3 col = mix(uBurgundy, uHighlight, fresnel * 0.45 + sweep * 0.35);
            float alpha = 0.05 + fresnel * 0.34 + scanline * 0.045 + sweep * 0.14;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.55));
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[radius, 48, 48]} />
      <primitive object={shaderMat} ref={matRef} attach="material" />
    </mesh>
  );
}

/**
 * Outer Fresnel hologram atmosphere aura.
 */
function HologramAura({ radius = GLOBE_RADIUS }) {
  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          glowColor: { value: new THREE.Color('#C81E4A') },
          rimColor: { value: new THREE.Color('#FFFFFF') },
        },
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 glowColor;
          uniform vec3 rimColor;
          varying vec3 vNormal;
          void main() {
            float rim = clamp(0.64 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
            float intensity = pow(rim, 3.0);
            vec3 col = mix(glowColor, rimColor, pow(rim, 5.0) * 0.5);
            gl_FragColor = vec4(col, 1.0) * intensity * 0.75;
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  return (
    <mesh scale={[1.13, 1.13, 1.13]} material={shaderMat}>
      <sphereGeometry args={[radius, 48, 48]} />
    </mesh>
  );
}

/**
 * Rotating holographic projection rings orbiting the globe.
 */
function HologramRings({ radius = GLOBE_RADIUS }) {
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.14;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.1;
  });

  return (
    <group>
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.25, 0.28, 0]}>
        <ringGeometry args={[radius * 1.2, radius * 1.212, 96]} />
        <meshBasicMaterial
          color="#C81E4A"
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 1.85, -0.35, 0]}>
        <ringGeometry args={[radius * 1.3, radius * 1.308, 96]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Animated holographic Bezier arc between Tamil Nadu and a global city.
 */
function CreatorArc({ start, end, phaseOffset = 0 }) {
  const pulseRef = useRef(null);

  const { curve, lineGeometry } = useMemo(() => {
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const distance = start.distanceTo(end);
    mid.normalize().multiplyScalar(GLOBE_RADIUS + distance * 0.26);

    const bezier = new THREE.QuadraticBezierCurve3(start, mid, end);
    const points = bezier.getPoints(48);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    return { curve: bezier, lineGeometry: geometry };
  }, [start, end]);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const t = (((clock.getElapsedTime() * 0.34 + phaseOffset) % 1) + 1) % 1;
    const pos = curve.getPointAt(t);
    pulseRef.current.position.copy(pos);
  });

  return (
    <group>
      <line geometry={lineGeometry}>
        <lineBasicMaterial color="#C81E4A" transparent opacity={0.42} />
      </line>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}

/**
 * Glowing holographic pin on Tamil Nadu, India.
 */
function TamilNaduPin({ position, onFocusPin, showTooltip, setShowTooltip }) {
  const ringRef = useRef(null);

  const quaternion = useMemo(() => {
    const normal = position.clone().normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    return q;
  }, [position]);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = (clock.getElapsedTime() * 0.85) % 1;
    const scale = 1 + t * 2.4;
    ringRef.current.scale.set(scale, scale, 1);
    ringRef.current.material.opacity = (1 - t) * 0.9;
  });

  return (
    <group position={position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onFocusPin();
          setShowTooltip((prev) => !prev);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          setShowTooltip(true);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.052, 16, 16]} />
        <meshBasicMaterial color="#C81E4A" />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.024, 12, 12]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>

      <mesh ref={ringRef} quaternion={quaternion}>
        <ringGeometry args={[0.052, 0.078, 32]} />
        <meshBasicMaterial
          color="#FFFFFF"
          side={THREE.DoubleSide}
          transparent
          opacity={0.85}
        />
      </mesh>

      {showTooltip && (
        <Html position={[0, 0.2, 0]} center style={{ pointerEvents: 'auto' }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFocusPin();
            }}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 bg-black/85 px-2.5 py-1 text-[11px] font-semibold text-white shadow-[0_6px_20px_rgba(109,0,26,0.75)] backdrop-blur-md transition hover:border-white/60"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C81E4A] animate-pulse" />
            <span>Tamil Nadu, India</span>
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Main interactive 3D Hologram Globe Scene.
 */
function GlobeScene({ focusTrigger, showTooltip, setShowTooltip }) {
  const controlsRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const targetCameraPosRef = useRef(null);
  const { camera } = useThree();

  const {
    dottedGeometry,
    graticuleGeometry,
    coastlineGeometry,
    dotTexture,
  } = useMemo(() => {
    return {
      dottedGeometry: buildDottedLandGeometry(GLOBE_RADIUS + 0.008),
      graticuleGeometry: buildGraticuleGeometry(GLOBE_RADIUS + 0.003),
      coastlineGeometry: buildCoastlineGeometry(GLOBE_RADIUS + 0.012),
      dotTexture: createDotSpriteTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      dottedGeometry.dispose();
      graticuleGeometry.dispose();
      coastlineGeometry.dispose();
      dotTexture.dispose();
    };
  }, [dottedGeometry, graticuleGeometry, coastlineGeometry, dotTexture]);

  const tnPosition = useMemo(
    () =>
      latLonToVector3(
        TAMIL_NADU_COORDS.lat,
        TAMIL_NADU_COORDS.lon,
        GLOBE_RADIUS + 0.018
      ),
    []
  );

  // Medium framing oriented gently toward India
  useEffect(() => {
    const initialDir = latLonToVector3(16, 72, 1).normalize();
    camera.position.copy(initialDir.multiplyScalar(5.5));
    camera.lookAt(0, 0, 0);
  }, [camera]);

  const focusOnTamilNadu = () => {
    const normal = tnPosition.clone().normalize();
    targetCameraPosRef.current = normal.multiplyScalar(3.9);
  };

  useEffect(() => {
    if (focusTrigger > 0) {
      focusOnTamilNadu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTrigger]);

  useFrame((_, delta) => {
    if (targetCameraPosRef.current && !isDragging) {
      camera.position.lerp(
        targetCameraPosRef.current,
        Math.min(1, delta * 4.2)
      );
      if (camera.position.distanceTo(targetCameraPosRef.current) < 0.03) {
        targetCameraPosRef.current = null;
      }
      controlsRef.current?.update();
    }
  });

  const hubPositions = useMemo(
    () =>
      WORLD_HUBS.map((hub) => ({
        ...hub,
        pos: latLonToVector3(hub.lat, hub.lon, GLOBE_RADIUS + 0.014),
      })),
    []
  );

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 4, 5]} intensity={1.4} color="#FFFFFF" />

      <Stars
        radius={40}
        depth={24}
        count={750}
        factor={2.0}
        saturation={0}
        fade
        speed={0.35}
      />

      {/* Translucent See-Through Hologram Core */}
      <HologramCore radius={GLOBE_RADIUS} />

      {/* Translucent Wireframe Graticule (front & back visible) */}
      <lineSegments geometry={graticuleGeometry}>
        <lineBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.16}
          depthWrite={false}
        />
      </lineSegments>

      {/* Holographic Vector Coastlines */}
      <lineSegments geometry={coastlineGeometry}>
        <lineBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </lineSegments>

      {/* Holographic Dotted-Matrix Landmasses */}
      <points geometry={dottedGeometry}>
        <pointsMaterial
          size={0.04}
          map={dotTexture}
          vertexColors
          transparent
          opacity={0.85}
          alphaTest={0.04}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Hologram Outer Aura & Orbital Projection Rings */}
      <HologramAura radius={GLOBE_RADIUS} />
      <HologramRings radius={GLOBE_RADIUS} />

      {/* Tamil Nadu, India Hologram Pin */}
      <TamilNaduPin
        position={tnPosition}
        onFocusPin={focusOnTamilNadu}
        showTooltip={showTooltip}
        setShowTooltip={setShowTooltip}
      />

      {/* Animated Hologram Creator Arcs */}
      {hubPositions.map((hub, idx) => (
        <React.Fragment key={hub.name}>
          <CreatorArc
            start={tnPosition}
            end={hub.pos}
            phaseOffset={idx * 0.21}
          />
          <mesh position={hub.pos}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </React.Fragment>
      ))}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={3.2}
        maxDistance={7.4}
        rotateSpeed={0.65}
        zoomSpeed={0.75}
        autoRotate={!isDragging && !targetCameraPosRef.current}
        autoRotateSpeed={0.55}
        onStart={() => {
          setIsDragging(true);
          targetCameraPosRef.current = null;
        }}
        onEnd={() => {
          setIsDragging(false);
        }}
      />
    </>
  );
}

export default function EarthGlobe() {
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [showTooltip, setShowTooltip] = useState(true);

  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 40, near: 0.1, far: 100, position: [0, 0, 5.5] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <GlobeScene
          focusTrigger={focusTrigger}
          showTooltip={showTooltip}
          setShowTooltip={setShowTooltip}
        />
      </Canvas>

      {/* Only the clean Focus Tamil Nadu control (worldwide text box removed) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-2 flex justify-end">
        <button
          type="button"
          onClick={() => {
            setShowTooltip(true);
            setFocusTrigger((prev) => prev + 1);
          }}
          className="btn-gloss-burgundy pointer-events-auto rounded-full px-3.5 py-1 text-[11px] font-semibold"
        >
          Focus Tamil Nadu
        </button>
      </div>
    </div>
  );
}
