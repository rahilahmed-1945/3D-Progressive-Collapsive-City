'use client';

import React, { useEffect, useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import { useSimulationStore } from '@/store/useSimulationStore';
import * as THREE from 'three';

export default function CameraController() {
  const controlsRef = useRef<CameraControls>(null);
  const { cameraTarget } = useSimulationStore();

  useEffect(() => {
    if (controlsRef.current && cameraTarget) {
      // Calculate a position slightly elevated and offset from the target
      const [tx, ty, tz] = cameraTarget;
      
      // We want to fly to look at the target from a dynamic angle
      controlsRef.current.setLookAt(
        tx + 4, ty + 6, tz + 6, // Camera position
        tx, ty, tz,             // Look at target
        true                    // Animate
      );
    } else if (controlsRef.current) {
      // Default overview position
      controlsRef.current.setLookAt(
        0, 8, 12,
        0, 0, 0,
        true
      );
    }
  }, [cameraTarget]);

  return (
    <CameraControls 
      ref={controlsRef} 
      maxPolarAngle={Math.PI / 2 - 0.1} // Prevent looking from below ground
      minDistance={2}
      maxDistance={25}
      dollySpeed={0.5}
      smoothTime={0.8} // Very smooth cinematic interpolation
    />
  );
}
