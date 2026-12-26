import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates an interactive, extruded 3D object from the Poseiden Edits logo
 * surrounded by counter-rotating metallic burgundy & chrome orbital rings.
 */
function ExtrudedPoseidenEmblem({ isDragging }) {
  const groupRef = useRef(null);
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);

  const texture = useTexture('/assets/images/poseiden_logo_transparent.png');
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  }, [texture]);

  // 20 tightly stacked Z-slices create physical 3D extrusion depth & bevel edges
  const layers = useMemo(() => {
    const count = 20;
    const totalDepth = 0.22;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const z = (t - 0.5) * totalDepth;
      const isCap = i === 0 || i === count - 1;
      const isNearCap = i === 1 || i === count - 2;
      return {
        z,
        isCap,
        color: isCap ? '#FFFFFF' : isNearCap ? '#F4B8C4' : '#850020',
        emissive: isCap ? '#FFFFFF' : '#4A0011',
        emissiveIntensity: isCap ? 0.12 : 0.28,
        metalness: isCap ? 0.35 : 0.78,
        roughness: isCap ? 0.18 : 0.26,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current && !isDragging) {
      groupRef.current.position.y = Math.sin(t * 1.4) * 0.06;
      // Gentle front-facing 3D sway so typography never mirrors backwards
      groupRef.current.rotation.y = Math.sin(t * 0.65) * 0.28;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.35;
      outerRingRef.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.5) * 0.12;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.45;
      innerRingRef.current.rotation.y = Math.cos(t * 0.4) * 0.25;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Extruded 3D Logo Mesh Stack */}
      {layers.map((layer, idx) => (
        <mesh key={idx} position={[0, 0, layer.z]}>
          <planeGeometry args={[2.35, 2.35]} />
          <meshStandardMaterial
            map={texture}
            color={layer.color}
            emissive={layer.emissive}
            emissiveIntensity={layer.emissiveIntensity}
            metalness={layer.metalness}
            roughness={layer.roughness}
            transparent
            alphaTest={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Subtle 3D Holographic Glass Backing Disc */}
      <mesh position={[0, 0, -0.14]}>
        <ringGeometry args={[1.22, 1.255, 64]} />
        <meshStandardMaterial
          color="#C81E4A"
          emissive="#6D001A"
          emissiveIntensity={0.7}
          metalness={0.8}
          roughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Tilted 3D Metallic Orbital Rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[1.45, 0.014, 16, 96]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#9E0B2D"
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-Math.PI / 3.1, 0.4, 0]}>
        <torusGeometry args={[1.32, 0.011, 16, 96]} />
        <meshStandardMaterial
          color="#C81E4A"
          emissive="#6D001A"
          emissiveIntensity={0.5}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export default function PoseidenLogo3D() {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing select-none">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 38, position: [0, 0.15, 4.3] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 5, 5]} intensity={2.2} color="#FFFFFF" />
        <directionalLight position={[-4, -3, 3]} intensity={1.4} color="#C81E4A" />
        <pointLight position={[0, 0, -3]} intensity={1.8} color="#9E0B2D" />

        <ExtrudedPoseidenEmblem isDragging={isDragging} />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.5}
          minAzimuthAngle={-Math.PI / 3}
          maxAzimuthAngle={Math.PI / 3}
          rotateSpeed={0.8}
          onStart={() => setIsDragging(true)}
          onEnd={() => setIsDragging(false)}
        />
      </Canvas>
    </div>
  );
}
