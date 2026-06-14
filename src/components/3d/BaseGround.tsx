'use client';

import React from 'react';
import { Grid } from '@react-three/drei';

export default function BaseGround() {
  return (
    <group>
      {/* Dark base floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#050505" roughness={0.8} />
      </mesh>
      
      {/* Sci-fi glowing grid */}
      <Grid
        position={[0, 0, 0]}
        args={[100, 100]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#004444"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#00aaaa"
        fadeDistance={30}
        fadeStrength={1}
      />
    </group>
  );
}
