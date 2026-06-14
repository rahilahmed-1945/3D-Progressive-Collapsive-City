'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshStandardMaterial } from 'three';
import { useSimulationStore } from '@/store/useSimulationStore';
import * as THREE from 'three';

export default function CollapseDistrict({ position }: { position: [number, number, number] }) {
  const { corruption } = useSimulationStore();
  const cracksMaterialRef = useRef<MeshStandardMaterial>(null);

  useFrame((state, delta) => {
    if (cracksMaterialRef.current) {
      // Base intensity scales with corruption
      const baseIntensity = THREE.MathUtils.mapLinear(corruption, 0, 100, 0.1, 3.0);
      
      // Add chaotic flickering if corruption is high
      const flicker = corruption > 50 
        ? Math.random() * (corruption / 100) * 2 
        : 0;
        
      const targetIntensity = baseIntensity + flicker;
      
      // Faster lerp for more chaotic flickering look
      cracksMaterialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        cracksMaterialRef.current.emissiveIntensity, 
        targetIntensity, 
        delta * 10
      );
    }
  });

  return (
    <group position={position}>
      {/* Broken ruined structures */}
      <mesh position={[-0.3, 0.4, -0.2]} rotation={[0.2, 0.5, 0.1]} castShadow>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial color="#221111" roughness={1} />
      </mesh>
      
      <mesh position={[0.4, 0.3, 0.3]} rotation={[-0.1, -0.4, 0.3]} castShadow>
        <boxGeometry args={[0.6, 0.6, 1.0]} />
        <meshStandardMaterial color="#331111" roughness={1} />
      </mesh>

      {/* Chaotic glowing cracks */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 2.5]} />
        <meshStandardMaterial 
          ref={cracksMaterialRef}
          color="#ff0000" 
          emissive="#ff0000" 
          emissiveIntensity={0.5} 
          transparent 
          opacity={0.4} 
          wireframe
        />
      </mesh>
    </group>
  );
}
