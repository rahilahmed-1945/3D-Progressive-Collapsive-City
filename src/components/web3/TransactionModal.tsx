'use client';

import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Cpu, Fingerprint, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { GOVERNANCE_DAO_ADDRESS, GOVERNANCE_DAO_ABI, proposalIdToUint } from '@/lib/contracts';
import { supabase } from '@/lib/supabase';

export default function TransactionModal() {
  const { isTransactionPending, setMetrics, selectedProposal, executeProposal, addLedgerEntry, addLog } = useSimulationStore();
  const [step, setStep] = useState(-1);
  const [errorMsg, setErrorMsg] = useState('');

  const { writeContract, data: hash, error: writeError, isPending: isConfirmingWallet } = useWriteContract();
  
  const { isLoading: isWaitingForTx, isSuccess: isTxConfirmed, data: receipt, error: txError } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (isTransactionPending && selectedProposal && step === -1) {
      setStep(0);
      setErrorMsg('');
      
      // Prompt wallet signature
      writeContract({
        address: GOVERNANCE_DAO_ADDRESS as `0x${string}`,
        abi: GOVERNANCE_DAO_ABI,
        functionName: 'vote',
        args: [proposalIdToUint(selectedProposal), true], // true for support
      });
    }
  }, [isTransactionPending, selectedProposal, step, writeContract]);

  useEffect(() => {
    if (isConfirmingWallet) {
      setStep(0); // Awaiting Signature
    } else if (hash && isWaitingForTx) {
      setStep(1); // Broadcasting / Awaiting Block
    } else if (isTxConfirmed && receipt) {
      setStep(2); // Consensus Reached
      
      if (selectedProposal) {
        executeProposal(selectedProposal);
        addLedgerEntry({
          id: `L-${Math.random().toString(36).substring(2, 6)}`.toUpperCase(),
          txHash: hash || '0x00',
          blockNumber: Number(receipt.blockNumber),
          timestamp: new Date().toLocaleTimeString(),
          proposalId: selectedProposal,
          status: 'SUCCESS'
        });
        addLog({ event: `DAO Consensus reached. Proposal ${selectedProposal} executed on-chain.`, type: 'success' });
        
        // Broadcast execution to other players in the room
        const state = useSimulationStore.getState();
        if (state.roomId) {
          supabase.channel(`room:${state.roomId}`).send({
            type: 'broadcast',
            event: 'EXECUTE_PROPOSAL',
            payload: { proposalId: selectedProposal, walletAddress: state.walletAddress }
          });
        }
      }

      // Close modal after delay
      const t = setTimeout(() => {
        setMetrics({ isTransactionPending: false });
        setStep(-1);
      }, 2000);
      return () => clearTimeout(t);
    } else if (writeError || txError) {
      setStep(3); // Error / Rejected
      setErrorMsg(writeError?.message || txError?.message || 'Transaction Failed');
      
      // Auto close on error after delay
      const t = setTimeout(() => {
        setMetrics({ isTransactionPending: false });
        setStep(-1);
      }, 4000);
      return () => clearTimeout(t);
    }
  }, [isConfirmingWallet, isWaitingForTx, isTxConfirmed, writeError, txError, hash, receipt, selectedProposal, executeProposal, addLedgerEntry, addLog, setMetrics]);

  if (!isTransactionPending) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 2px, #00ffff 3px, #00ffff 3px)', backgroundSize: '100% 4px' }} />

      <div className={`relative w-96 bg-black border ${step === 3 ? 'border-red-500/50 shadow-[0_0_50px_rgba(255,0,0,0.2)]' : 'border-cyan-500/50 shadow-[0_0_50px_rgba(34,211,238,0.2)]'} p-6 rounded flex flex-col gap-6 overflow-hidden transition-colors duration-300`}>
        
        {step !== 3 && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-[pulse_2s_ease-in-out_infinite]" />
        )}
        {step === 3 && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-[pulse_1s_ease-in-out_infinite]" />
        )}

        <div className={`flex items-center gap-3 border-b ${step === 3 ? 'border-red-500/30' : 'border-cyan-500/30'} pb-3`}>
          {step === 3 ? <XCircle size={20} className="text-red-500 animate-pulse" /> : <Lock size={20} className="text-cyan-400 animate-pulse" />}
          <h3 className={`text-lg font-mono tracking-widest ${step === 3 ? 'text-red-400' : 'text-cyan-300'}`}>ON-CHAIN EXECUTION</h3>
        </div>

        <div className="space-y-4 font-mono text-xs">
          
          <div className="flex items-center justify-between">
            <span className={step >= 0 ? (step === 3 ? 'text-red-400' : 'text-cyan-300') : 'text-gray-600'}>1. Awaiting Wallet Signature</span>
            {step === 0 && <span className="animate-spin text-cyan-500"><Cpu size={14}/></span>}
            {step > 0 && step !== 3 && <span className="text-green-400"><ShieldCheck size={14}/></span>}
            {step === 3 && <span className="text-red-500"><XCircle size={14}/></span>}
          </div>

          <div className="flex items-center justify-between">
            <span className={step >= 1 ? (step === 3 ? 'text-red-400' : 'text-cyan-300') : 'text-gray-600'}>2. Broadcasting to Network</span>
            {step === 1 && <span className="animate-spin text-cyan-500"><Cpu size={14}/></span>}
            {step > 1 && step !== 3 && <span className="text-green-400"><ShieldCheck size={14}/></span>}
          </div>

          <div className="flex items-center justify-between">
            <span className={step >= 2 ? 'text-cyan-300' : 'text-gray-600'}>3. Awaiting DAO Consensus (Block)</span>
            {step === 2 && !isTxConfirmed && <span className="animate-spin text-cyan-500"><Cpu size={14}/></span>}
            {isTxConfirmed && <span className="text-green-400"><ShieldCheck size={14}/></span>}
          </div>

        </div>

        {hash && (
          <div className="bg-cyan-950/30 p-3 rounded border border-cyan-800/50 animate-in slide-in-from-bottom-4">
            <div className="text-[10px] text-cyan-500/60 uppercase mb-1">Tx Hash</div>
            <div className="text-cyan-400 tracking-wider font-bold truncate">{hash}</div>
          </div>
        )}

        {isTxConfirmed && (
          <div className="flex items-center justify-center gap-2 text-green-400 font-bold bg-green-950/30 p-2 rounded animate-in zoom-in">
            <Fingerprint size={16} /> GOVERNANCE APPROVED
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col items-center justify-center gap-2 text-red-400 font-bold bg-red-950/30 p-3 rounded animate-in zoom-in text-center">
            <div className="flex items-center gap-2"><XCircle size={16} /> TRANSACTION FAILED</div>
            <div className="text-[9px] text-red-300/70 truncate w-full">{errorMsg}</div>
          </div>
        )}

      </div>
    </div>
  );
}
