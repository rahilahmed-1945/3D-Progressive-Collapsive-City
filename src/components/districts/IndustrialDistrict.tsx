'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { useSimulationStore } from '@/store/useSimulationStore';
import * as THREE from 'three';

export default function IndustrialDistrict({ position }: { position: [number, number, number] }) {
  const { pollution } = useSimulationStore();
  const smokeMaterialRef = useRef<MeshBasicMaterial>(null);
  const smokeMeshRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (smokeMaterialRef.current) {
      // Opacity tied directly to pollution
      const targetOpacity = THREE.MathUtils.mapLinear(pollution, 0, 100, 0.1, 0.8);
      smokeMaterialRef.current.opacity = THREE.MathUtils.lerp(smokeMaterialRef.current.opacity, targetOpacity, delta * 2);
      
      // Color shifts darker gray as pollution rises
      const cleanSmoke = new THREE.Color('#cccccc');
      const dirtySmoke = new THREE.Color('#333333');
      smokeMaterialRef.current.color.lerpColors(cleanSmoke, dirtySmoke, pollution / 100);
    }
    
    if (smokeMeshRef.current) {
      // Scale smoke based on pollution
      const targetScale = THREE.MathUtils.mapLinear(pollution, 0, 100, 0.5, 2.0);
      smokeMeshRef.current.scale.setScalar(THREE.MathUtils.lerp(smokeMeshRef.current.scale.x, targetScale, delta * 2));
      
      // Rotate smoke slowly
      smokeMeshRef.current.rotation.y += delta * 0.5;
      smokeMeshRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <group position={position}>
      {/* Main Factory block */}
      <mesh position={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#443322" roughness={0.9} metalness={0.2} />
      </mesh>
      
      {/* Smokestacks */}
      <mesh position={[-0.4, 2, -0.4]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 1, 8]} />
        <meshStandardMaterial color="#332211" roughness={0.9} />
      </mesh>
      <mesh position={[0.4, 1.8, 0.2]} castShadow>
        <cylinderGeometry args={[0.1, 0.15, 0.8, 8]} />
        <meshStandardMaterial color="#332211" roughness={0.9} />
      </mesh>

      {/* Dynamic smoke particle effect */}
      <mesh ref={smokeMeshRef} position={[-0.4, 2.8, -0.4]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial ref={smokeMaterialRef} color="#aaaaaa" transparent opacity={0.4} />
      </mesh>
      <mesh position={[0.4, 2.5, 0.2]} scale={0.7}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial color="#aaaaaa" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
