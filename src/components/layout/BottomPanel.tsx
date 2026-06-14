'use client';

import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { checkGlobalWarnings } from '@/lib/aiEngine';
import { supabase } from '@/lib/supabase';

export default function BottomPanel() {
  const stateVars = useSimulationStore((s) => ({
    economy: s.economy, pollution: s.pollution, corruption: s.corruption, happiness: s.happiness,
    healthcare: s.healthcare, education: s.education, infrastructure: s.infrastructure, 
    energyStability: s.energyStability, civilUnrestRisk: s.civilUnrestRisk
  }));
  const setMetrics = useSimulationStore(s => s.setMetrics);
  
  // Create smooth animated numbers using a local state that lerps towards the store state
  const [displayMetrics, setDisplayMetrics] = useState(stateVars);

  useEffect(() => {
    let animationFrameId: number;
    
    const animate = () => {
      setDisplayMetrics(prev => ({
        economy: prev.economy + (stateVars.economy - prev.economy) * 0.05,
        pollution: prev.pollution + (stateVars.pollution - prev.pollution) * 0.05,
        corruption: prev.corruption + (stateVars.corruption - prev.corruption) * 0.05,
        happiness: prev.happiness + (stateVars.happiness - prev.happiness) * 0.05,
        healthcare: prev.healthcare + (stateVars.healthcare - prev.healthcare) * 0.05,
        education: prev.education + (stateVars.education - prev.education) * 0.05,
        infrastructure: prev.infrastructure + (stateVars.infrastructure - prev.infrastructure) * 0.05,
        energyStability: prev.energyStability + (stateVars.energyStability - prev.energyStability) * 0.05,
        civilUnrestRisk: prev.civilUnrestRisk + (stateVars.civilUnrestRisk - prev.civilUnrestRisk) * 0.05,
      }));
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [stateVars]);

  // Periodic AI Warning Check
  useEffect(() => {
    const warningInterval = setInterval(() => {
      const state = useSimulationStore.getState();
      const warning = checkGlobalWarnings(state);
      
      if (warning) {
        // Prevent spamming the exact same warning every second
        const now = Date.now();
        if (now - state.lastGlobalWarningTime > 15000) {
          state.addLog({ event: warning, type: 'ai-alert' });
          state.setMetrics({ lastGlobalWarningTime: now });
          
          if (state.roomId) {
            supabase.channel(`room:${state.roomId}`).send({
              type: 'broadcast',
              event: 'AI_ALERT',
              payload: { message: warning }
            });
          }
        }
      }
    }, 2000);
    
    return () => clearInterval(warningInterval);
  }, []);

  // Continuous District Pressure System
  useEffect(() => {
    const pressureInterval = setInterval(() => {
      const state = useSimulationStore.getState();
      
      // Calculate slow pressure changes
      let dEconomy = 0; let dPollution = 0; let dCorruption = 0; let dHappiness = 0;
      let dHealthcare = 0; let dCivilUnrestRisk = 0; let dInfrastructure = 0;
      
      // High corruption slowly increases unrest and degrades infrastructure
      if (state.corruption > 60) {
        dCivilUnrestRisk += 0.5;
        dInfrastructure -= 0.5;
      }
      
      // High pollution slowly reduces healthcare and happiness
      if (state.pollution > 60) {
        dHealthcare -= 0.5;
        dHappiness -= 0.5;
      }
      
      // High prosperity improves things slowly
      if (state.economy > 70 && state.happiness > 70) {
        dHealthcare += 0.5;
        dInfrastructure += 0.5;
        dCivilUnrestRisk -= 0.5;
      }
      
      // Apply the pressure if there are changes
      if (dCivilUnrestRisk !== 0 || dHealthcare !== 0 || dInfrastructure !== 0 || dHappiness !== 0) {
        state.setMetrics({
          civilUnrestRisk: Math.max(0, Math.min(100, state.civilUnrestRisk + dCivilUnrestRisk)),
          healthcare: Math.max(0, Math.min(100, state.healthcare + dHealthcare)),
          infrastructure: Math.max(0, Math.min(100, state.infrastructure + dInfrastructure)),
          happiness: Math.max(0, Math.min(100, state.happiness + dHappiness)),
        });
      }
      
    }, 2000); // Ticks every 2 seconds
    
    return () => clearInterval(pressureInterval);
  }, []);

  const metrics = [
    { label: 'Economy', value: displayMetrics.economy, color: 'bg-green-500' },
    { label: 'Pollution', value: displayMetrics.pollution, color: 'bg-amber-500' },
    { label: 'Corruption', value: displayMetrics.corruption, color: 'bg-red-500' },
    { label: 'Happiness', value: displayMetrics.happiness, color: 'bg-cyan-500' },
    { label: 'Healthcare', value: displayMetrics.healthcare, color: 'bg-blue-400' },
    { label: 'Infrastructure', value: displayMetrics.infrastructure, color: 'bg-orange-400' },
    { label: 'Energy', value: displayMetrics.energyStability, color: 'bg-yellow-400' },
    { label: 'Unrest Risk', value: displayMetrics.civilUnrestRisk, color: 'bg-red-600' },
  ];

  return (
    <div className="absolute bottom-0 left-96 right-80 bg-black/50 backdrop-blur-md border-t border-cyan-500/30 p-6 z-10 flex flex-wrap justify-between gap-y-4">
      {metrics.map((m) => (
        <div key={m.label} className="w-[22%]">
          <div className="flex justify-between text-[10px] uppercase tracking-widest text-cyan-200 mb-1">
            <span>{m.label}</span>
            <span className="font-mono font-bold text-white drop-shadow-[0_0_5px_currentColor]" style={{ color: m.color.replace('bg-', 'text-').replace('-500', '-400').replace('-400', '-300').replace('-600', '-500') }}>
              {m.value.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-cyan-950/80 rounded-full overflow-hidden border border-cyan-900/50">
            <div 
              className={`h-full ${m.color} transition-all duration-300 ease-out shadow-[0_0_15px_currentColor]`}
              style={{ width: `${m.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
