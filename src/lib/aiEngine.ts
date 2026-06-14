export type Severity = 'green' | 'yellow' | 'red';

export interface AdvisorOpinion {
  id: string;
  name: string;
  role: string;
  avatar: string;
  opinion: string;
}

export interface ProposalAnalysis {
  proposalId: string;
  projectedOutcome: string;
  severity: Severity;
  advisors: AdvisorOpinion[];
}

export interface SimState {
  economy: number;
  pollution: number;
  corruption: number;
  happiness: number;
  healthcare: number;
  education: number;
  infrastructure: number;
  energyStability: number;
  civilUnrestRisk: number;
}

export function getFallbackAnalysis(proposalId: string, state: SimState): ProposalAnalysis {
  // Fallback in case the API times out
  return {
    proposalId,
    projectedOutcome: 'Unknown System Outcome',
    severity: 'yellow',
    advisors: [
      {
        id: 'a1',
        name: 'Eco-Mind v2.1',
        role: 'Environmental AI',
        avatar: 'leaf',
        opinion: 'CONNECTION TIMEOUT. Analyzing local cache metrics only. Proceed with caution.'
      },
      {
        id: 'a2',
        name: 'Apex-Capital-Net',
        role: 'Economist AI',
        avatar: 'chart',
        opinion: 'OFFLINE. Risk unquantifiable without central processing node.'
      },
      {
        id: 'a3',
        name: 'Citadel-Core',
        role: 'Citizen Welfare AI',
        avatar: 'users',
        opinion: 'COMMUNICATION ERROR. Cannot predict population response.'
      }
    ]
  };
}

export function checkGlobalWarnings(state: SimState): string | null {
  if (state.corruption > 80 && state.civilUnrestRisk > 70) return 'Citadel-Core: SEVERE CORRUPTION & UNREST. System collapse imminent.';
  if (state.pollution > 80 && state.healthcare < 30) return 'Eco-Mind v2.1: TOXIC ENVIRONMENT. Healthcare infrastructure nearing failure.';
  if (state.economy < 20 && state.infrastructure < 30) return 'Apex-Capital-Net: BANKRUPTCY & INFRASTRUCTURE DECAY. Emergency measures required.';
  if (state.civilUnrestRisk > 90) return 'Citadel-Core: CRITICAL CIVIL UNREST. Authoritarian instability detected.';
  if (state.energyStability < 20) return 'Eco-Mind v2.1: GRID FAILURE IMMINENT. Blackouts rolling across sectors.';
  
  if (state.economy > 80 && state.happiness > 80 && state.pollution < 30 && state.education > 70) return 'System: Golden Age prosperity achieved. Long-term sustainability rising.';
  
  return null;
}
