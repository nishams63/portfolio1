'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial, Float, Torus, Sphere } from '@react-three/drei';
import * as THREE from 'three';

/* ── Morphing core sphere ── */
function CoreSphere() {
  const meshRef = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    meshRef.current.rotation.y = t * 0.15;
    meshRef.current.rotation.x = Math.sin(t * 0.2) * 0.3;
  });
  return (
    <Float speed={1.2} floatIntensity={0.5} rotationIntensity={0.2}>
      <Sphere ref={meshRef} args={[1.35, 128, 128]}>
        <MeshDistortMaterial
          color="#C9A84C"
          emissive="#7a5a10"
          emissiveIntensity={0.6}
          roughness={0.05}
          metalness={0.9}
          distort={0.38}
          speed={1.8}
          transparent
          opacity={0.92}
        />
      </Sphere>
    </Float>
  );
}

/* ── Outer wireframe shell ── */
function WireShell() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.rotation.y = -t * 0.08;
    ref.current.rotation.z = t * 0.04;
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[2.1, 1]} />
      <meshBasicMaterial
        color="#C9A84C"
        wireframe
        transparent
        opacity={0.12}
      />
    </mesh>
  );
}

/* ── Orbiting ring 1 (equatorial) ── */
function Ring1() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.rotation.z = t * 0.25;
    ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.15) * 0.15;
  });
  return (
    <Torus ref={ref} args={[2.0, 0.018, 8, 200]}>
      <meshBasicMaterial color="#E8C97A" transparent opacity={0.7} />
    </Torus>
  );
}

/* ── Orbiting ring 2 (tilted) ── */
function Ring2() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 0.18;
    ref.current.rotation.z = Math.PI / 3;
  });
  return (
    <Torus ref={ref} args={[2.5, 0.012, 8, 200]}>
      <meshBasicMaterial color="#C9A84C" transparent opacity={0.4} />
    </Torus>
  );
}

/* ── Orbiting ring 3 (slow, large) ── */
function Ring3() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.rotation.y = -t * 0.1;
    ref.current.rotation.x = Math.PI / 5;
  });
  return (
    <Torus ref={ref} args={[3.0, 0.008, 8, 200]}>
      <meshBasicMaterial color="#C9A84C" transparent opacity={0.2} />
    </Torus>
  );
}

/* ── Floating particle dots ── */
function Particles() {
  const count = 220;
  const ref = useRef<THREE.Points>(null!);

  const { positions, sizes } = (() => {
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2.2 + Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      sz[i] = Math.random() * 3 + 0.5;
    }
    return { positions: pos, sizes: sz };
  })();

  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.getElapsedTime() * 0.05;
    ref.current.rotation.x = clock.getElapsedTime() * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color="#E8C97A"
        size={0.025}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
      />
    </points>
  );
}

/* ── Dynamic lights that orbit ── */
function MovingLights() {
  const l1 = useRef<THREE.PointLight>(null!);
  const l2 = useRef<THREE.PointLight>(null!);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    l1.current.position.set(Math.sin(t * 0.6) * 4, Math.cos(t * 0.4) * 3, 2);
    l2.current.position.set(Math.cos(t * 0.5) * -4, Math.sin(t * 0.7) * 2, -2);
  });
  return (
    <>
      <pointLight ref={l1} color="#FFD97A" intensity={8} distance={10} />
      <pointLight ref={l2} color="#C9A84C" intensity={5} distance={8} />
    </>
  );
}

export default function FloatingShape() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.15} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#FFF8E8" />
        <directionalLight position={[-8, -5, -5]} intensity={0.8} color="#C9A84C" />
        <MovingLights />
        <CoreSphere />
        <WireShell />
        <Ring1 />
        <Ring2 />
        <Ring3 />
        <Particles />
      </Canvas>
    </div>
  );
}
