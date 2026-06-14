'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial } from 'three';
import { useSimulationStore } from '@/store/useSimulationStore';
import * as THREE from 'three';

export default function SmartDistrict({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<MeshStandardMaterial>(null);
  const { happiness } = useSimulationStore();

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Gentle hovering effect, speeds up slightly with high happiness
      const hoverSpeed = THREE.MathUtils.mapLinear(happiness, 0, 100, 1, 3);
      meshRef.current.position.y = position[1] + 0.5 + Math.sin(state.clock.elapsedTime * hoverSpeed) * 0.1;
    }

    if (materialRef.current) {
      // Emissive intensity tied directly to happiness
      const targetIntensity = THREE.MathUtils.mapLinear(happiness, 0, 100, 0.2, 2.5);
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, targetIntensity, delta * 2);
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 2, 6]} />
        <meshStandardMaterial 
          ref={materialRef}
          color="#00ffff" 
          emissive="#00aaaa" 
          emissiveIntensity={0.8}
          wireframe={false}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Base ring */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1, 32]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}
