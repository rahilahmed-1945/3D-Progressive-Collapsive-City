'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { useSimulationStore } from '@/store/useSimulationStore';
import * as THREE from 'three';

export default function EnvironmentSetup() {
  const { pollution, corruption, civilUnrestRisk, happiness, previewData } = useSimulationStore();
  const fogRef = useRef<THREE.Fog>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const directionalLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((state, delta) => {
    // ----- FUTURE PROJECTION OVERRIDES -----
    let effectivePollution = pollution;
    let effectiveCorruption = corruption;
    let effectiveUnrest = civilUnrestRisk;
    let effectiveHappiness = happiness;

    if (previewData) {
      if (previewData.visualState === 'collapse') {
        effectivePollution = 100;
        effectiveCorruption = 100;
        effectiveUnrest = 100;
        effectiveHappiness = 0;
      } else if (previewData.visualState === 'prosperity') {
        effectivePollution = 0;
        effectiveCorruption = 0;
        effectiveUnrest = 0;
        effectiveHappiness = 100;
      }
    }

    // Smoothly interpolate fog density
    const targetFogNear = THREE.MathUtils.mapLinear(effectivePollution, 0, 100, 15, 2);
    const targetFogFar = THREE.MathUtils.mapLinear(effectivePollution, 0, 100, 50, 15);
    
    // Smoothly interpolate fog color
    const baseFogColor = new THREE.Color('#020813');
    const smogColor = new THREE.Color('#3a3518'); // Sickly brown/yellow
    const collapseFogColor = new THREE.Color('#501111'); // Red toxic fog
    
    let targetFogColor = baseFogColor.clone().lerp(smogColor, effectivePollution / 100);
    if (previewData && previewData.visualState === 'collapse') {
      targetFogColor = collapseFogColor;
    }

    if (fogRef.current) {
      fogRef.current.near = THREE.MathUtils.lerp(fogRef.current.near, targetFogNear, delta * 2);
      fogRef.current.far = THREE.MathUtils.lerp(fogRef.current.far, targetFogFar, delta * 2);
      fogRef.current.color.lerp(targetFogColor, delta * 2);
    }

    // Smoothly interpolate ambient light color
    const baseLight = new THREE.Color('#4488ff');
    const warningLight = new THREE.Color('#ff2222');
    const unrestWeight = Math.max(effectiveCorruption, effectiveUnrest) / 100;
    
    const happyBoost = new THREE.Color('#ffffff');
    const targetColor = baseLight.clone()
      .lerp(warningLight, unrestWeight)
      .lerp(happyBoost, Math.max(0, (effectiveHappiness - 60) / 40));
    
    if (ambientLightRef.current) {
      ambientLightRef.current.color.lerp(targetColor, delta * 2);
    }

    // Dim directional light slightly as pollution rises, brighten as happiness rises
    if (directionalLightRef.current) {
      let targetIntensity = THREE.MathUtils.mapLinear(effectivePollution, 0, 100, 1.5, 0.3);
      if (effectiveHappiness > 80) targetIntensity += 0.5;
      if (previewData && previewData.visualState === 'collapse') targetIntensity = 0.1;
      directionalLightRef.current.intensity = THREE.MathUtils.lerp(directionalLightRef.current.intensity, targetIntensity, delta * 2);
    }
  });

  return (
    <>
      <color attach="background" args={['#020813']} />
      <fog ref={fogRef} attach="fog" args={['#020813', 15, 50]} />
      
      <ambientLight ref={ambientLightRef} intensity={0.3} color="#4488ff" />
      <directionalLight 
        ref={directionalLightRef}
        position={[10, 20, 10]} 
        intensity={1.5} 
        color="#ffffff" 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, 5, -10]} intensity={2} color="#00ffff" distance={20} />
      
      <Environment preset="night" />
    </>
  );
}
