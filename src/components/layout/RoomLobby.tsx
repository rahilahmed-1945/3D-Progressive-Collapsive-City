'use client';

import React, { useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Network, Fingerprint } from 'lucide-react';

export default function RoomLobby() {
  const { roomId, setMetrics } = useSimulationStore();
  const [inputRoom, setInputRoom] = useState('');

  if (roomId) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black backdrop-blur-md">
      
      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 2px, #00ffff 3px, #00ffff 3px)', backgroundSize: '100% 4px' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-black to-black" />

      <div className="relative w-96 bg-black/80 border border-cyan-500/50 p-8 rounded-xl shadow-[0_0_50px_rgba(34,211,238,0.15)] flex flex-col gap-6 overflow-hidden">
        
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-[pulse_2s_ease-in-out_infinite]" />

        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-[0.2em] text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
            PARALLEL EARTH
          </h2>
          <p className="text-xs uppercase tracking-widest text-cyan-500/70">
            Multiplayer Governance Node
          </p>
        </div>

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest text-cyan-400 flex items-center gap-2">
              <Network size={12} /> Target Room ID
            </label>
            <input 
              type="text" 
              value={inputRoom}
              onChange={(e) => setInputRoom(e.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
              placeholder="e.g. NeoTokyo-7"
              className="w-full bg-cyan-950/30 border border-cyan-800 focus:border-cyan-400 rounded px-4 py-3 text-sm text-cyan-100 font-mono outline-none transition-colors"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inputRoom.trim()) {
                  setMetrics({ roomId: inputRoom.trim() });
                }
              }}
            />
          </div>

          <button 
            onClick={() => {
              if (inputRoom.trim()) {
                setMetrics({ roomId: inputRoom.trim() });
              }
            }}
            disabled={!inputRoom.trim()}
            className="w-full flex items-center justify-center gap-2 bg-cyan-900/40 hover:bg-cyan-600/60 disabled:opacity-50 disabled:hover:bg-cyan-900/40 border border-cyan-700/50 hover:border-cyan-400 py-3 rounded text-sm transition-all text-cyan-100 font-bold tracking-wider"
          >
            <Fingerprint size={16} /> INITIALIZE LINK
          </button>
        </div>
        
        <div className="text-center text-[9px] text-cyan-500/50 uppercase tracking-widest mt-2">
          P2P Sync Active via Supabase Realtime
        </div>
      </div>
    </div>
  );
}
