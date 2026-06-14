'use client';

import React from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Activity, Network, Fingerprint } from 'lucide-react';

import { useAccount } from 'wagmi';
import { Users } from 'lucide-react';

export default function GovernanceStatus() {
  const { corruption, happiness, pollution, isTransactionPending, connectedPlayers, roomId } = useSimulationStore();
  const { chain } = useAccount();

  // Simulated DAO metrics based on underlying sim variables
  const daoStability = Math.max(0, 100 - corruption - (pollution / 2));
  const networkHealth = Math.max(0, 100 - corruption);
  const consensusStrength = happiness;

  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 flex gap-6 bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-xl px-6 py-3 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
      
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-500/70">
          <Activity size={12} />
          DAO Stability
        </div>
        <div className={`text-sm font-mono font-bold ${daoStability > 70 ? 'text-green-400' : daoStability > 40 ? 'text-amber-400' : 'text-red-400 drop-shadow-[0_0_5px_currentColor]'}`}>
          {daoStability.toFixed(1)}%
        </div>
      </div>

      <div className="w-px h-8 bg-cyan-500/20" />

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-500/70">
          <Network size={12} />
          Network Health
        </div>
        <div className={`text-sm font-mono font-bold ${networkHealth > 70 ? 'text-green-400' : networkHealth > 40 ? 'text-amber-400' : 'text-red-400 drop-shadow-[0_0_5px_currentColor]'}`}>
          {networkHealth.toFixed(1)}%
        </div>
      </div>

      <div className="w-px h-8 bg-cyan-500/20" />

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-500/70">
          <Fingerprint size={12} />
          Consensus
        </div>
        <div className={`text-sm font-mono font-bold ${consensusStrength > 70 ? 'text-green-400' : consensusStrength > 40 ? 'text-amber-400' : 'text-red-400 drop-shadow-[0_0_5px_currentColor]'}`}>
          {consensusStrength.toFixed(1)}%
        </div>
      </div>

      <div className="w-px h-8 bg-cyan-500/20" />

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-500/70">
          <Network size={12} />
          Network
        </div>
        <div className={`text-sm font-mono font-bold ${chain ? 'text-cyan-400' : 'text-gray-500'}`}>
          {chain ? chain.name : 'DISCONNECTED'}
        </div>
      </div>

      <div className="w-px h-8 bg-cyan-500/20" />

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-cyan-500/70">
          <Users size={12} />
          {roomId || 'Local'} Nodes
        </div>
        <div className="text-sm font-mono font-bold text-cyan-400 flex items-center gap-2">
          {connectedPlayers} <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        </div>
      </div>

      {isTransactionPending && (
        <>
          <div className="w-px h-8 bg-cyan-500/20" />
          <div className="flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase tracking-widest text-cyan-400 animate-pulse font-bold">
              Syncing Block...
            </span>
          </div>
        </>
      )}

    </div>
  );
}
