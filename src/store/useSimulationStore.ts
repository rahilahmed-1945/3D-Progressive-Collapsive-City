import { create } from 'zustand';

export type DistrictType = 'smart' | 'industrial' | 'collapse';

interface District {
  id: string;
  type: DistrictType;
  position: [number, number, number];
}

export interface LogEvent {
  time: string;
  event: string;
  type: 'success' | 'warning' | 'error' | 'info' | 'ai-alert';
}

export interface LedgerEntry {
  id: string;
  txHash: string;
  blockNumber: number;
  timestamp: string;
  proposalId: string;
  status: 'SUCCESS' | 'REVERTED';
}

interface SimulationState {
  economy: number;
  pollution: number;
  corruption: number;
  happiness: number;
  healthcare: number;
  education: number;
  infrastructure: number;
  energyStability: number;
  civilUnrestRisk: number;
  districts: District[];
  logs: LogEvent[];
  cameraTarget: [number, number, number] | null;
  selectedProposal: string | null;
  lastGlobalWarningTime: number;
  
  // Web3 State
  ledger: LedgerEntry[];
  walletAddress: string | null;
  isTransactionPending: boolean;
  
  // Future Prediction State
  previewYear: number | null;
  previewData: any | null;
  
  // Multiplayer State
  roomId: string | null;
  connectedPlayers: number;
  
  // Actions
  setMetrics: (metrics: Partial<Omit<SimulationState, 'districts' | 'setMetrics' | 'updateDistrict' | 'logs' | 'executeProposal' | 'addLog' | 'setSelectedProposal' | 'addLedgerEntry' | 'executeRemoteProposal'>>) => void;
  updateDistrict: (id: string, type: DistrictType) => void;
  addLog: (log: Omit<LogEvent, 'time'>) => void;
  addLedgerEntry: (entry: LedgerEntry) => void;
  executeProposal: (proposalId: string) => void;
  executeRemoteProposal: (proposalId: string) => void;
  setSelectedProposal: (id: string | null) => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  economy: 50,
  pollution: 30,
  corruption: 20,
  happiness: 60,
  healthcare: 60,
  education: 50,
  infrastructure: 50,
  energyStability: 60,
  civilUnrestRisk: 10,
  
  districts: [
    { id: 'd1', type: 'smart', position: [-3, 0, -3] },
    { id: 'd2', type: 'industrial', position: [3, 0, -2] },
    { id: 'd3', type: 'collapse', position: [0, 0, 3] },
  ],
  
  logs: [
    { time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }), event: 'System initialized.', type: 'info' }
  ],
  
  cameraTarget: null,
  selectedProposal: null,
  lastGlobalWarningTime: 0,
  
  ledger: [],
  walletAddress: null,
  isTransactionPending: false,
  
  previewYear: null,
  previewData: null,
  
  roomId: null,
  connectedPlayers: 1,

  setMetrics: (metrics) => set((state) => ({ ...state, ...metrics })),
  
  updateDistrict: (id, type) => set((state) => ({
    districts: state.districts.map(d => d.id === id ? { ...d, type } : d)
  })),

  addLog: (log) => set((state) => ({
    logs: [{ ...log, time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }) }, ...state.logs].slice(0, 50)
  })),
  
  addLedgerEntry: (entry) => set((state) => ({
    ledger: [entry, ...state.ledger]
  })),

  executeProposal: (proposalId) => {
    // Both local and remote execution trigger state changes
    get().executeRemoteProposal(proposalId);
    
    // Only the local executor needs camera focus
    const state = get();
    switch (proposalId) {
      case 'green_energy':
        set({ cameraTarget: state.districts.find(d => d.id === 'd1')?.position || null });
        get().addLog({ event: 'Green Energy Reform implemented. Pollution dropping.', type: 'success' });
        break;
      case 'industrial_expansion':
        set({ cameraTarget: state.districts.find(d => d.id === 'd2')?.position || null });
        get().addLog({ event: 'Industrial expansion approved. Economy surging, pollution rising.', type: 'warning' });
        break;
      case 'corrupt_spending':
        set({ cameraTarget: state.districts.find(d => d.id === 'd3')?.position || null });
        get().addLog({ event: 'Emergency funds misappropriated. Corruption spike detected.', type: 'error' });
        break;
    }
    
    // Clear selected proposal after execution
    set({ selectedProposal: null });
  },

  executeRemoteProposal: (proposalId) => {
    const state = get();
    
    switch (proposalId) {
      case 'green_energy':
        set({
          pollution: Math.max(0, state.pollution - 20),
          happiness: Math.min(100, state.happiness + 15),
          economy: Math.max(0, state.economy - 10),
          energyStability: Math.min(100, state.energyStability + 20),
          civilUnrestRisk: Math.max(0, state.civilUnrestRisk - 10),
        });
        break;
      case 'industrial_expansion':
        set({
          economy: Math.min(100, state.economy + 25),
          pollution: Math.min(100, state.pollution + 20),
          healthcare: Math.max(0, state.healthcare - 15),
          civilUnrestRisk: Math.min(100, state.civilUnrestRisk + 10),
          infrastructure: Math.max(0, state.infrastructure - 10),
        });
        break;
      case 'corrupt_spending':
        set({
          corruption: Math.min(100, state.corruption + 30),
          happiness: Math.max(0, state.happiness - 20),
          economy: Math.max(0, state.economy - 10),
          education: Math.max(0, state.education - 15),
          civilUnrestRisk: Math.min(100, state.civilUnrestRisk + 25),
        });
        break;
    }
  },

  setSelectedProposal: (id) => set({ selectedProposal: id }),
}));
