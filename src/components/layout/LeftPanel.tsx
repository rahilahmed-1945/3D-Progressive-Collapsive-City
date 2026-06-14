'use client';

import React, { useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Leaf, Factory, AlertOctagon, ChevronRight, FileText, CheckCircle2, XCircle } from 'lucide-react';

export default function LeftPanel() {
  const { selectedProposal, setSelectedProposal, ledger } = useSimulationStore();
  const [tab, setTab] = useState<'PROPOSALS' | 'LEDGER'>('PROPOSALS');

  const proposals = [
    {
      id: 'green_energy',
      title: 'Green Energy Reform',
      icon: <Leaf size={20} />,
      desc: 'Subsidize renewable energy grids in the Smart District.',
      color: 'cyan',
    },
    {
      id: 'industrial_expansion',
      title: 'Industrial Expansion',
      icon: <Factory size={20} />,
      desc: 'Deregulate manufacturing quotas to boost economic output.',
      color: 'amber',
    },
    {
      id: 'corrupt_spending',
      title: 'Emergency Spending',
      icon: <AlertOctagon size={20} />,
      desc: 'Deploy massive shadow-funds to stabilize collapsing sectors.',
      color: 'red',
    }
  ];

  return (
    <div className="absolute left-0 top-0 bottom-0 w-[340px] bg-black/50 backdrop-blur-md border-r border-cyan-500/30 flex flex-col z-10 text-cyan-50">
      <div className="p-6 pb-2">
        <h2 className="text-2xl font-bold tracking-wider text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
          PARALLEL EARTH
        </h2>
        <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-200/60 mt-1 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          Web3 DAO Link Active
        </p>
      </div>

      <div className="flex px-6 mt-4 gap-4 border-b border-cyan-500/30">
        <button 
          onClick={() => setTab('PROPOSALS')}
          className={`pb-2 text-xs uppercase tracking-widest font-bold transition-colors ${tab === 'PROPOSALS' ? 'text-cyan-300 border-b-2 border-cyan-400' : 'text-cyan-500/50 hover:text-cyan-400'}`}
        >
          Proposals
        </button>
        <button 
          onClick={() => { setTab('LEDGER'); setSelectedProposal(null); }}
          className={`pb-2 text-xs uppercase tracking-widest font-bold transition-colors ${tab === 'LEDGER' ? 'text-cyan-300 border-b-2 border-cyan-400' : 'text-cyan-500/50 hover:text-cyan-400'}`}
        >
          Ledger
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 p-6 custom-scrollbar">
        
        {tab === 'PROPOSALS' && proposals.map((p) => (
          <button 
            key={p.id}
            onClick={() => setSelectedProposal(p.id)}
            className={`w-full text-left bg-${p.color}-950/30 border ${
              selectedProposal === p.id 
                ? `border-${p.color}-400 shadow-[0_0_15px_rgba(var(--color-${p.color}-500),0.3)]` 
                : `border-${p.color}-800/50 hover:border-${p.color}-500/80`
            } rounded-lg p-4 flex flex-col gap-2 relative overflow-hidden group transition-all`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 bg-${p.color}-900/50 rounded text-${p.color}-400`}>
                  {p.icon}
                </div>
                <h4 className="font-semibold text-sm">{p.title}</h4>
              </div>
              <ChevronRight size={16} className={`text-${p.color}-500 opacity-50 group-hover:opacity-100 transition-opacity`} />
            </div>
            <p className={`text-xs text-${p.color}-100/70 leading-relaxed`}>
              {p.desc}
            </p>
          </button>
        ))}

        {tab === 'LEDGER' && (
          <div className="space-y-4 font-mono">
            {ledger.length === 0 ? (
              <div className="text-center text-cyan-500/50 text-xs py-10 italic">
                No governance executions found on-chain.
              </div>
            ) : (
              ledger.map(entry => (
                <div key={entry.id} className="bg-cyan-950/20 border border-cyan-800/40 rounded p-3 text-xs flex flex-col gap-2">
                  <div className="flex justify-between items-center text-cyan-500/70 border-b border-cyan-800/50 pb-1 mb-1">
                    <span>Block: {entry.blockNumber}</span>
                    <span>{entry.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-2 font-bold text-cyan-300">
                    <FileText size={14} /> {entry.proposalId.replace('_', ' ').toUpperCase()}
                  </div>
                  <div className="text-cyan-500/50 truncate text-[10px]">
                    Hash: {entry.txHash}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] mt-1 text-green-400 bg-green-950/30 w-fit px-2 py-0.5 rounded">
                    <CheckCircle2 size={10} /> {entry.status}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
