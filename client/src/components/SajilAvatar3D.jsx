import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function GLBCharacter({ modelUrl, isWaving, wireframe }) {
  const groupRef = useRef(null);
  const { scene, animations } = useGLTF(modelUrl);

  // Clone scene safely and auto-normalize scale & feet-on-pedestal alignment
  const { normalizedScene, scale, offset } = useMemo(() => {
    const cloned = scene.clone(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 2.05;
    const s = size.y > 0 ? targetHeight / size.y : 1;

    return {
      normalizedScene: cloned,
      scale: s,
      offset: [-center.x * s, -box.min.y * s - 1.0, -center.z * s],
    };
  }, [scene]);

  // Apply wireframe toggle across all meshes
  useEffect(() => {
    normalizedScene.traverse((child) => {
      if (child.isMesh && child.material) {
        const mats = Array.isArray(child.material)
          ? child.material
          : [child.material];
        mats.forEach((m) => {
          m.wireframe = wireframe;
          m.needsUpdate = true;
        });
      }
    });
  }, [normalizedScene, wireframe]);

  const { actions, names } = useAnimations(animations, groupRef);

  // Pick waving animation clip if available, otherwise fall back to first clip
  useEffect(() => {
    if (!names || names.length === 0) return;

    const waveClip =
      names.find((n) => /wave|greet|hello|hi/i.test(n)) || names[0];
    const idleClip =
      names.find((n) => /idle|stand|breath/i.test(n)) || waveClip;

    const targetName = isWaving ? waveClip : idleClip;
    const action = actions[targetName];

    Object.values(actions).forEach((act) => {
      if (act && act !== action) act.fadeOut(0.25);
    });

    if (action) {
      action.reset().fadeIn(0.25).play();
    }

    return () => {
      Object.values(actions).forEach((act) => act?.stop());
    };
  }, [actions, names, isWaving]);

  return (
    <group>
      <group
        ref={groupRef}
        position={offset}
        scale={[scale, scale, scale]}
      >
        <primitive object={normalizedScene} />
      </group>

      {/* Glossy Burgundy Studio Pedestal */}
      <mesh position={[0, -1.03, 0]}>
        <cylinderGeometry args={[0.62, 0.68, 0.06, 48]} />
        <meshPhysicalMaterial
          color="#160006"
          metalness={0.75}
          roughness={0.18}
          clearcoat={1.0}
          wireframe={wireframe}
        />
      </mesh>
      <mesh position={[0, -0.998, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.012, 12, 64]} />
        <meshStandardMaterial
          color="#C81E4A"
          emissive="#6D001A"
          emissiveIntensity={1.1}
          wireframe={wireframe}
        />
      </mesh>
    </group>
  );
}

export default function SajilAvatar3D({ modelUrl = '/assets/models/sajil_avatar.glb' }) {
  const [isWaving, setIsWaving] = useState(true);
  const [wireframe, setWireframe] = useState(false);

  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing select-none">
      <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-white/20 bg-[#6D001A]/75 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
        360° GLB
      </div>

      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 36, position: [0.3, 0.25, 3.6] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 5]} intensity={2.1} color="#FFFFFF" />
        <directionalLight position={[-4, 3, -3]} intensity={1.2} color="#C81E4A" />
        <pointLight position={[0, -1, 2]} intensity={0.8} color="#9E0B2D" />

        <GLBCharacter
          modelUrl={modelUrl}
          isWaving={isWaving}
          wireframe={wireframe}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.95}
          rotateSpeed={0.75}
        />
      </Canvas>

      {/* Interactive Controls */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsWaving((prev) => !prev)}
          className={`pointer-events-auto rounded-full px-3 py-1 text-[11px] font-semibold transition ${
            isWaving ? 'btn-gloss-burgundy' : 'btn-gloss-dark'
          }`}
        >
          {isWaving ? 'Waving: ON' : 'Idle Pose'}
        </button>

        <button
          type="button"
          onClick={() => setWireframe((prev) => !prev)}
          className={`pointer-events-auto rounded-full px-3 py-1 text-[11px] font-semibold transition ${
            wireframe ? 'btn-gloss-burgundy' : 'btn-gloss-dark'
          }`}
        >
          {wireframe ? 'Solid Mesh' : 'Wireframe'}
        </button>
      </div>
    </div>
  );
}
