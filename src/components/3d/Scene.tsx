'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, Noise, Scanline } from '@react-three/postprocessing';
import { useSimulationStore } from '@/store/useSimulationStore';
import BaseGround from './BaseGround';
import EnvironmentSetup from './EnvironmentSetup';
import SmartDistrict from '../districts/SmartDistrict';
import IndustrialDistrict from '../districts/IndustrialDistrict';
import CollapseDistrict from '../districts/CollapseDistrict';
import CameraController from './CameraController';

export default function Scene() {
  const { districts, previewData } = useSimulationStore();

  return (
    <div className="absolute inset-0 z-0 bg-[#020813]">
      <Canvas camera={{ position: [0, 8, 12], fov: 45 }}>
        <EnvironmentSetup />
        <BaseGround />
        
        {districts.map((district) => {
          if (district.type === 'smart') return <SmartDistrict key={district.id} position={district.position} />;
          if (district.type === 'industrial') return <IndustrialDistrict key={district.id} position={district.position} />;
          if (district.type === 'collapse') return <CollapseDistrict key={district.id} position={district.position} />;
          return null;
        })}

        <CameraController />

        <EffectComposer>
          <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} mipmapBlur intensity={1.5} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
          
          {previewData && (
            <>
              <Noise opacity={0.15} />
              <Scanline density={1.5} opacity={0.05} />
            </>
          )}
        </EffectComposer>
      </Canvas>
    </div>
  );
}
