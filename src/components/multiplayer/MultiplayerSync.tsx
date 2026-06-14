'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useSimulationStore } from '@/store/useSimulationStore';

export default function MultiplayerSync() {
  const { roomId, setMetrics, executeRemoteProposal, addLog } = useSimulationStore();
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!roomId) return;

    // Create a unique channel for this room
    const channel = supabase.channel(`room:${roomId}`, {
      config: {
        presence: { key: Math.random().toString() },
        broadcast: { self: false } // We don't need to process our own messages
      }
    });
    channelRef.current = channel;

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const playerCount = Object.keys(state).length;
        setMetrics({ connectedPlayers: Math.max(1, playerCount) });
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        // If we are the oldest/host, we could broadcast current state. 
        // For hackathon simplicity, we just broadcast whenever someone joins.
        const state = useSimulationStore.getState();
        channel.send({
          type: 'broadcast',
          event: 'SYNC_STATE',
          payload: {
            economy: state.economy,
            pollution: state.pollution,
            corruption: state.corruption,
            happiness: state.happiness,
          }
        });
      })
      .on('broadcast', { event: 'SYNC_STATE' }, ({ payload }) => {
        setMetrics(payload);
      })
      .on('broadcast', { event: 'EXECUTE_PROPOSAL' }, ({ payload }) => {
        const { proposalId, walletAddress } = payload;
        
        // Execute the visual transformations and state changes remotely
        executeRemoteProposal(proposalId);
        
        // Add log identifying who did it
        const shortAddr = walletAddress ? `${walletAddress.substring(0, 6)}...` : 'Unknown Node';
        addLog({ 
          event: `[P2P] ${shortAddr} executed ${proposalId.replace('_', ' ')}.`, 
          type: 'info' 
        });
      })
      .on('broadcast', { event: 'AI_ALERT' }, ({ payload }) => {
        addLog({ event: payload.message, type: 'ai-alert' });
      })
      .on('broadcast', { event: 'SYNC_PREVIEW' }, ({ payload }) => {
        setMetrics({ previewYear: payload.year, previewData: payload.data });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, setMetrics, executeRemoteProposal, addLog]);

  return null; // Headless component
}
