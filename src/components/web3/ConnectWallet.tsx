'use client';

import React, { useEffect } from 'react';
import { useConnect, useAccount, useDisconnect } from 'wagmi';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Wallet, LogOut } from 'lucide-react';

export default function ConnectWallet() {
  const { connect, connectors } = useConnect();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { setMetrics, addLog } = useSimulationStore();

  useEffect(() => {
    if (isConnected && address) {
      setMetrics({ walletAddress: address });
      addLog({ event: `Wallet Connected: ${address.substring(0, 6)}...${address.substring(address.length - 4)}`, type: 'success' });
    } else {
      setMetrics({ walletAddress: null });
    }
  }, [isConnected, address, setMetrics, addLog]);

  if (isConnected && address) {
    return (
      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <div className="flex items-center gap-2 bg-cyan-950/40 border border-cyan-500/50 backdrop-blur-md rounded-full px-4 py-2 text-sm text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="font-mono">{`${address.substring(0, 6)}...${address.substring(address.length - 4)}`}</span>
        </div>
        <button 
          onClick={() => disconnect()}
          className="p-2 bg-red-950/40 border border-red-500/50 hover:bg-red-900/60 hover:border-red-400 rounded-full text-red-400 transition-all"
        >
          <LogOut size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="absolute top-6 right-6 z-20">
      <button 
        onClick={() => connect({ connector: connectors[0] })}
        className="flex items-center gap-2 bg-cyan-900/40 border border-cyan-400 hover:bg-cyan-600/60 hover:border-cyan-300 backdrop-blur-md rounded-full px-5 py-2 text-sm text-cyan-50 shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all group"
      >
        <Wallet size={16} className="text-cyan-300 group-hover:text-white transition-colors" />
        <span className="font-bold tracking-wider">CONNECT WALLET</span>
      </button>
    </div>
  );
}
