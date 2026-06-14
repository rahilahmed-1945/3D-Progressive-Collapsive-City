'use client';

import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { ProposalAnalysis, getFallbackAnalysis } from '@/lib/aiEngine';
import { Check, X, ShieldAlert, Cpu, Activity, UserCircle, RefreshCcw } from 'lucide-react';

const TypewriterText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        setDisplayedText(text.substring(0, i));
        i++;
        if (i > text.length) clearInterval(interval);
      }, 15);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(timeout);
  }, [text, delay]);

  return <span>{displayedText}</span>;
};

export default function AIAnalysisPanel() {
  const { selectedProposal, setSelectedProposal, walletAddress, setMetrics, addLog } = useSimulationStore();
  const state = useSimulationStore((s) => ({
    economy: s.economy,
    pollution: s.pollution,
    corruption: s.corruption,
    happiness: s.happiness,
    healthcare: s.healthcare,
    education: s.education,
    infrastructure: s.infrastructure,
    energyStability: s.energyStability,
    civilUnrestRisk: s.civilUnrestRisk,
  }));
  
  const [analysis, setAnalysis] = useState<ProposalAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchAnalysis = async (forceFallback = false) => {
    if (!selectedProposal) return;
    
    setIsLoading(true);
    setError(false);
    setAnalysis(null);

    if (forceFallback) {
      setAnalysis(getFallbackAnalysis(selectedProposal, state));
      setIsLoading(false);
      return;
    }

    try {
      // We pass some mock description context to the API based on ID
      const descriptions: Record<string, string> = {
        'green_energy': 'Subsidize renewable energy grids in the Smart District.',
        'industrial_expansion': 'Deregulate manufacturing quotas to boost economic output.',
        'corrupt_spending': 'Deploy massive shadow-funds to stabilize collapsing sectors.'
      };
      
      const res = await fetch('/api/analyze-governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalId: selectedProposal,
          description: descriptions[selectedProposal] || 'Unknown proposal',
          state
        })
      });

      if (!res.ok) throw new Error('API Error');

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAnalysis(data);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProposal) {
      fetchAnalysis();
    } else {
      setAnalysis(null);
      setError(false);
      setIsLoading(false);
    }
  }, [selectedProposal, state]);

  if (!selectedProposal) return null;

  const severityColors = {
    green: 'text-green-400 border-green-500/50 bg-green-950/30',
    yellow: 'text-amber-400 border-amber-500/50 bg-amber-950/30',
    red: 'text-red-400 border-red-500/50 bg-red-950/30 shadow-[0_0_15px_rgba(255,0,0,0.2)]',
  };

  const getIcon = (avatar: string) => {
    if (avatar === 'leaf') return <ShieldAlert size={18} />;
    if (avatar === 'chart') return <Activity size={18} />;
    if (avatar === 'users') return <UserCircle size={18} />;
    return <Cpu size={18} />;
  };

  return (
    <div className="absolute left-[340px] top-1/2 -translate-y-1/2 w-[450px] bg-black/60 backdrop-blur-xl border border-cyan-500/40 rounded-xl p-6 flex flex-col z-20 text-cyan-50 shadow-[0_0_30px_rgba(0,150,255,0.1)] animate-in fade-in zoom-in-95 duration-300">
      
      <div className="flex justify-between items-center mb-6 border-b border-cyan-500/30 pb-3">
        <div>
          <h3 className="text-lg font-bold text-cyan-300 flex items-center gap-2">
            <Cpu size={20} className="animate-pulse text-cyan-400" />
            AI Governance Analysis
          </h3>
          <p className="text-[10px] uppercase font-mono text-cyan-500/70 mt-1">
            Analyzing ID: {selectedProposal.toUpperCase()}
          </p>
        </div>
        <button onClick={() => setSelectedProposal(null)} className="text-cyan-500 hover:text-cyan-300">
          <X size={24} />
        </button>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <Cpu size={32} className="text-cyan-400 animate-spin" />
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-300 animate-pulse">
            Connecting to Central AI Network...
          </div>
          <div className="text-[10px] text-cyan-500/50 font-mono">Running predictive models</div>
        </div>
      )}

      {error && !isLoading && (
        <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
          <ShieldAlert size={32} className="text-red-400" />
          <div>
            <div className="text-sm font-bold text-red-400 mb-1">AI NETWORK UNREACHABLE</div>
            <div className="text-xs text-red-300/70">Central intelligence node failed to respond in time.</div>
          </div>
          <div className="flex gap-3 mt-2">
            <button 
              onClick={() => fetchAnalysis()}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-900/40 hover:bg-cyan-800/60 border border-cyan-500/50 rounded text-xs transition-colors"
            >
              <RefreshCcw size={14} /> Retry Connection
            </button>
            <button 
              onClick={() => fetchAnalysis(true)}
              className="flex items-center gap-2 px-4 py-2 bg-amber-900/40 hover:bg-amber-800/60 border border-amber-500/50 rounded text-xs text-amber-200 transition-colors"
            >
              Use Local Cache
            </button>
          </div>
        </div>
      )}

      {analysis && !isLoading && !error && (
        <>
          <div className={`mb-6 p-3 rounded-lg border ${severityColors[analysis.severity]} flex items-center justify-between animate-in fade-in`}>
            <span className="text-xs uppercase tracking-widest font-bold">Projected Outcome:</span>
            <span className="text-sm font-mono animate-pulse">{analysis.projectedOutcome}</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 mb-6 custom-scrollbar pr-2 max-h-[40vh]">
            {analysis.advisors.map((adv, index) => (
              <div key={adv.id} className="bg-cyan-950/20 border border-cyan-800/40 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-cyan-400">
                    {getIcon(adv.avatar)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-cyan-300">{adv.name}</div>
                    <div className="text-[9px] uppercase tracking-wider text-cyan-500/60">{adv.role}</div>
                  </div>
                </div>
                <div className="text-xs text-cyan-100/90 leading-relaxed font-mono min-h-[40px]">
                  <TypewriterText text={adv.opinion} delay={index * 600} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t border-cyan-500/30">
            <button 
              onClick={() => setSelectedProposal(null)}
              className="flex-1 flex items-center justify-center gap-2 bg-black/40 hover:bg-red-950/60 border border-red-800/50 hover:border-red-500 py-3 rounded text-sm transition-all text-red-300"
            >
              <X size={16} /> REJECT
            </button>
            <button 
              onClick={() => {
                if (!walletAddress) {
                  addLog({ event: 'ERROR: Wallet not connected. Please connect Web3 wallet to execute DAO proposals.', type: 'error' });
                  return;
                }
                setMetrics({ isTransactionPending: true });
              }}
              className="flex-1 flex items-center justify-center gap-2 bg-cyan-900/40 hover:bg-cyan-600/60 border border-cyan-700/50 hover:border-cyan-400 py-3 rounded text-sm transition-all text-cyan-100 font-bold shadow-[0_0_10px_rgba(34,211,238,0.2)] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
            >
              <Check size={16} /> EXECUTE
            </button>
          </div>
        </>
      )}
    </div>
  );
}
