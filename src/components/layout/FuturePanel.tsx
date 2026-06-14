'use client';

import React, { useState, useEffect } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { supabase } from '@/lib/supabase';
import { X, Clock, BrainCircuit, ShieldAlert, Sparkles, Activity } from 'lucide-react';

const TypewriterText = ({ text, delay = 0, speed = 15 }: { text: string; delay?: number; speed?: number }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDisplayedText(text.substring(0, i));
        i++;
        if (i > text.length) clearInterval(interval);
      }, speed);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, delay, speed]);

  return <span>{displayedText}</span>;
};

export default function FuturePanel({ onClose }: { onClose: () => void }) {
  const { setMetrics, previewYear, previewData, roomId } = useSimulationStore();
  const state = useSimulationStore((s) => ({
    economy: s.economy, pollution: s.pollution, corruption: s.corruption, happiness: s.happiness,
    healthcare: s.healthcare, education: s.education, infrastructure: s.infrastructure,
    energyStability: s.energyStability, civilUnrestRisk: s.civilUnrestRisk
  }));
  const ledger = useSimulationStore(s => s.ledger);
  
  const [isLoading, setIsLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const fetchProjection = async (year: number) => {
    setSelectedYear(year);
    setIsLoading(true);
    setMetrics({ previewYear: year, previewData: null });

    try {
      const res = await fetch('/api/predict-future', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year, state, ledger })
      });
      const data = await res.json();
      
      setMetrics({ previewData: data });

      // Broadcast to room
      if (roomId) {
        supabase.channel(`room:${roomId}`).send({
          type: 'broadcast',
          event: 'SYNC_PREVIEW',
          payload: { year, data }
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const closePanel = () => {
    setMetrics({ previewYear: null, previewData: null });
    
    // Broadcast close
    if (roomId) {
      supabase.channel(`room:${roomId}`).send({
        type: 'broadcast',
        event: 'SYNC_PREVIEW',
        payload: { year: null, data: null }
      });
    }
    onClose();
  };

  return (
    <div className="absolute right-12 top-24 w-[450px] bg-black/80 backdrop-blur-xl border border-fuchsia-500/40 rounded-xl p-6 flex flex-col z-40 text-fuchsia-50 shadow-[0_0_40px_rgba(217,70,239,0.15)] animate-in fade-in slide-in-from-right-8 duration-300">
      
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent animate-[pulse_2s_ease-in-out_infinite]" />

      <div className="flex justify-between items-center mb-6 border-b border-fuchsia-500/30 pb-3">
        <div>
          <h3 className="text-lg font-bold text-fuchsia-300 flex items-center gap-2">
            <Clock size={20} className="animate-spin-slow text-fuchsia-400" />
            PROJECTION ENGINE
          </h3>
          <p className="text-[10px] uppercase font-mono text-fuchsia-500/70 mt-1">
            Temporal Analysis Matrix
          </p>
        </div>
        <button onClick={closePanel} className="text-fuchsia-500 hover:text-fuchsia-300 transition-colors">
          <X size={24} />
        </button>
      </div>

      {!previewData && !isLoading && (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-fuchsia-200/70 font-mono mb-2">
            Select a temporal coordinate to simulate long-term civilizational consequences.
          </p>
          {[2030, 2040, 2050].map((year) => (
            <button 
              key={year}
              onClick={() => fetchProjection(year)}
              className="flex items-center justify-between p-4 bg-fuchsia-950/30 hover:bg-fuchsia-900/50 border border-fuchsia-800/50 rounded-lg transition-all group"
            >
              <div className="flex items-center gap-3">
                <BrainCircuit size={18} className="text-fuchsia-400 group-hover:animate-pulse" />
                <span className="font-mono font-bold tracking-widest">PROJECT {year}</span>
              </div>
              <span className="text-[10px] text-fuchsia-500/60 uppercase tracking-wider">Initialize</span>
            </button>
          ))}
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16 gap-6">
          <div className="relative">
            <Clock size={48} className="text-fuchsia-400 animate-spin" />
            <div className="absolute inset-0 border-t-2 border-fuchsia-300 rounded-full animate-[spin_1.5s_linear_infinite]" />
          </div>
          <div className="text-center">
            <div className="text-sm font-mono uppercase tracking-widest text-fuchsia-300 animate-pulse mb-1">
              Simulating Timeline: {selectedYear}
            </div>
            <div className="text-[10px] text-fuchsia-500/50 font-mono">
              Running multi-variable predictive algorithms...
            </div>
          </div>
        </div>
      )}

      {previewData && !isLoading && (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
          <div className={`p-3 rounded-lg border ${
            previewData.visualState === 'collapse' ? 'border-red-500/50 bg-red-950/30 text-red-200' :
            previewData.visualState === 'prosperity' ? 'border-green-500/50 bg-green-950/30 text-green-200' :
            'border-amber-500/50 bg-amber-950/30 text-amber-200'
          }`}>
            <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-widest text-xs">
              {previewData.visualState === 'collapse' && <ShieldAlert size={16} />}
              {previewData.visualState === 'prosperity' && <Sparkles size={16} />}
              {previewData.visualState === 'neutral' && <Activity size={16} />}
              Projected State: {previewData.visualState}
            </div>
            <div className="text-sm font-mono leading-relaxed min-h-[100px]">
              <TypewriterText text={previewData.narrative} speed={20} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase text-fuchsia-300">
                <span>Prosperity</span><span>{previewData.prosperityChance}%</span>
              </div>
              <div className="h-1.5 bg-fuchsia-950 rounded-full overflow-hidden">
                <div className="h-full bg-green-400" style={{ width: `${previewData.prosperityChance}%` }} />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase text-fuchsia-300">
                <span>Collapse Risk</span><span>{previewData.collapseRisk}%</span>
              </div>
              <div className="h-1.5 bg-fuchsia-950 rounded-full overflow-hidden">
                <div className="h-full bg-red-500" style={{ width: `${previewData.collapseRisk}%` }} />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase text-fuchsia-300">
                <span>Civil Unrest</span><span>{previewData.unrestProbability}%</span>
              </div>
              <div className="h-1.5 bg-fuchsia-950 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500" style={{ width: `${previewData.unrestProbability}%` }} />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] uppercase text-fuchsia-300">
                <span>Sustainability</span><span>{previewData.sustainabilityScore}%</span>
              </div>
              <div className="h-1.5 bg-fuchsia-950 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400" style={{ width: `${previewData.sustainabilityScore}%` }} />
              </div>
            </div>
          </div>

          <button 
            onClick={() => fetchProjection(selectedYear === 2030 ? 2040 : selectedYear === 2040 ? 2050 : 2030)}
            className="w-full py-3 border border-fuchsia-500/30 hover:border-fuchsia-400 hover:bg-fuchsia-900/30 rounded text-xs tracking-widest uppercase font-bold text-fuchsia-300 transition-colors"
          >
            Advance Timeline
          </button>
        </div>
      )}

    </div>
  );
}
