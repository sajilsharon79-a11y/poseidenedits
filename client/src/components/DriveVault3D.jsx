import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Helper to create a beveled 3D ribbon segment oriented along a 2D line segment (A -> B).
 */
function createRibbonGeometry(ax, ay, bx, by, thickness = 0.34, depth = 0.24) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);

  const hw = len / 2;
  const hh = thickness / 2;
  const chamfer = hh * 0.85;

  // Chamfered parallelogram/ribbon profile so the 3 sides interlock cleanly like the Drive delta
  const shape = new THREE.Shape();
  shape.moveTo(-hw + chamfer, -hh);
  shape.lineTo(hw - chamfer, -hh);
  shape.lineTo(hw + chamfer * 0.45, hh);
  shape.lineTo(-hw - chamfer * 0.45, hh);
  shape.closePath();

  const extrudeSettings = {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness: 0.032,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.translate(0, 0, -depth / 2);
  geo.rotateZ(angle);
  geo.translate((ax + bx) / 2, (ay + by) / 2, 0);
  return geo;
}

function InteractiveDrivePrism({ activeFolder, isHovered, setIsHovered, onOpenDrive }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const ribbonRefs = [useRef(null), useRef(null), useRef(null)];

  // Equilateral delta triangle vertices for the 3 interlocking Drive ribbons
  const { geometries, normals } = useMemo(() => {
    const r = 1.15;
    const vTop = [0, r * 0.92];
    const vRight = [r * 0.88, -r * 0.62];
    const vLeft = [-r * 0.88, -r * 0.62];

    // 3 sides: Right slope, Bottom bar, Left slope
    const g0 = createRibbonGeometry(vTop[0], vTop[1], vRight[0], vRight[1], 0.34, 0.24);
    const g1 = createRibbonGeometry(vRight[0], vRight[1], vLeft[0], vLeft[1], 0.34, 0.24);
    const g2 = createRibbonGeometry(vLeft[0], vLeft[1], vTop[0], vTop[1], 0.34, 0.24);

    // Outward normal vectors for interactive hover/selection separation
    const n0 = new THREE.Vector3(0.86, 0.45, 0.08).normalize();
    const n1 = new THREE.Vector3(0, -1, 0.08).normalize();
    const n2 = new THREE.Vector3(-0.86, 0.45, 0.08).normalize();

    return { geometries: [g0, g1, g2], normals: [n0, n1, n2] };
  }, []);

  const ribbonConfigs = [
    {
      index: 0,
      color: '#FFFFFF',
      emissive: '#3D000F',
      metalness: 0.78,
      roughness: 0.14,
      folderIndex: 0,
    },
    {
      index: 1,
      color: '#6D001A',
      emissive: '#4A0011',
      metalness: 0.65,
      roughness: 0.22,
      folderIndex: 1,
    },
    {
      index: 2,
      color: '#C81E4A',
      emissive: '#6D001A',
      metalness: 0.7,
      roughness: 0.18,
      folderIndex: 2,
    },
  ];

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.5) * 0.06;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.32;
    }

    // Smooth interactive expansion when hovered or when a folder pill is selected
    ribbonRefs.forEach((ref, i) => {
      if (!ref.current) return;
      const isActive = activeFolder === i;
      const expandDist = isActive ? 0.16 : isHovered ? 0.09 : 0.0;
      const targetPos = normals[i].clone().multiplyScalar(expandDist);
      ref.current.position.lerp(targetPos, Math.min(1, delta * 7));
    });
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setIsHovered(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        setIsHovered(false);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (onOpenDrive) onOpenDrive();
      }}
    >
      {/* 3 Interlocking Beveled Drive Ribbons */}
      {ribbonConfigs.map((cfg, idx) => {
        const isActive = activeFolder === cfg.folderIndex;
        return (
          <mesh
            key={cfg.index}
            ref={ribbonRefs[idx]}
            geometry={geometries[idx]}
          >
            <meshPhysicalMaterial
              color={cfg.color}
              emissive={cfg.emissive}
              emissiveIntensity={isActive ? 0.75 : isHovered ? 0.42 : 0.22}
              metalness={cfg.metalness}
              roughness={cfg.roughness}
              clearcoat={1.0}
              clearcoatRoughness={0.1}
            />
          </mesh>
        );
      })}

      {/* Center Glossy Core Glow Node */}
      <mesh position={[0, -0.08, 0]}>
        <octahedronGeometry args={[0.19, 0]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#C81E4A"
          emissiveIntensity={isHovered ? 1.4 : 0.85}
          metalness={0.5}
          roughness={0.15}
        />
      </mesh>

      {/* Tilted Holographic Orbital Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.35, 0.22, 0]}>
        <torusGeometry args={[1.52, 0.014, 16, 96]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#9E0B2D"
          emissiveIntensity={0.45}
          metalness={0.88}
          roughness={0.16}
        />
      </mesh>

      {/* Outer Secondary Burgundy Halo Ring */}
      <mesh rotation={[-Math.PI / 2.6, -0.35, 0]}>
        <torusGeometry args={[1.66, 0.01, 16, 96]} />
        <meshStandardMaterial
          color="#C81E4A"
          emissive="#6D001A"
          emissiveIntensity={0.6}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export default function DriveVault3D({ activeFolder, onOpenDrive }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing select-none">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 38, position: [0, 0.2, 4.7] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 5, 5]} intensity={2.2} color="#FFFFFF" />
        <directionalLight position={[-5, -3, 4]} intensity={1.3} color="#C81E4A" />
        <pointLight position={[0, 0, -3]} intensity={1.8} color="#6D001A" />

        <InteractiveDrivePrism
          activeFolder={activeFolder}
          isHovered={isHovered}
          setIsHovered={setIsHovered}
          onOpenDrive={onOpenDrive}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={0.8}
          autoRotate={!isDragging && !isHovered}
          autoRotateSpeed={1.25}
          onStart={() => setIsDragging(true)}
          onEnd={() => setIsDragging(false)}
        />
      </Canvas>
    </div>
  );
}
