'use client';

import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import FuturePanel from './FuturePanel';

export default function FutureProjectionToggle() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="absolute top-8 right-64 flex items-center gap-2 bg-black/60 border border-fuchsia-500/50 hover:bg-fuchsia-900/40 hover:border-fuchsia-400 px-4 py-2 rounded-lg text-fuchsia-300 transition-all font-mono tracking-widest text-xs shadow-[0_0_15px_rgba(217,70,239,0.2)]"
      >
        <Clock size={16} className="animate-pulse text-fuchsia-400" />
        PROJECTION ENGINE
      </button>

      {isOpen && <FuturePanel onClose={() => setIsOpen(false)} />}
    </>
  );
}
