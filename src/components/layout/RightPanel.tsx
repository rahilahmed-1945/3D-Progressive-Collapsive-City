'use client';

import React from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';

export default function RightPanel() {
  const { logs } = useSimulationStore();

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 bg-black/40 backdrop-blur-md border-l border-cyan-500/30 p-6 flex flex-col z-10 text-cyan-50">
      <h3 className="text-sm uppercase tracking-widest text-cyan-300 mb-4 border-b border-cyan-500/30 pb-2">
        Activity Log
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 text-sm animate-in fade-in slide-in-from-right-4 duration-500">
            <span className="text-cyan-500/60 font-mono text-xs mt-0.5 whitespace-nowrap">{log.time}</span>
            <span className={`
              ${log.type === 'success' ? 'text-green-400' : ''}
              ${log.type === 'warning' ? 'text-amber-400' : ''}
              ${log.type === 'info' ? 'text-cyan-200' : ''}
              ${log.type === 'error' ? 'text-red-400' : ''}
              ${log.type === 'ai-alert' ? 'text-purple-400 font-bold drop-shadow-[0_0_5px_currentColor] animate-pulse' : ''}
            `}>
              {log.type === 'ai-alert' ? `[AI WARNING] ${log.event}` : log.event}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
