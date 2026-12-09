import type { FunnelStage } from '../types/funnel.types';
export const INITIAL_STAGES: FunnelStage[] = [
  { id: 'new', name: 'Novos contatos', color: '#00d6a6', icon: 'contact' },
  { id: 'negotiation', name: 'Em negociação', color: '#fbbf24', icon: 'message' },
  { id: 'proposal', name: 'Propostas', color: '#a78bfa', icon: 'file' },
  { id: 'won', name: 'Concluídos', color: '#34d399', icon: 'check' },
];
