'use client';
import { useState } from 'react';
import { INITIAL_STAGES } from '../constants/funnel.constants';
import type { FunnelStage, FunnelOpportunity } from '../types/funnel.types';
export function useFunnelDraft() {
  const [stages, setStages] = useState(INITIAL_STAGES);
  const [opportunities, setOpportunities] = useState<FunnelOpportunity[]>([]);
  return {
    stages,
    opportunities,
    saveStage: (stage: Omit<FunnelStage, 'id'>, id?: string) =>
      setStages((current) =>
        id
          ? current.map((item) => (item.id === id ? { ...stage, id } : item))
          : [...current, { ...stage, id: crypto.randomUUID() }],
      ),
    addOpportunity: (title: string, stageId: string) =>
      setOpportunities((current) => [...current, { id: crypto.randomUUID(), title, stageId }]),
    moveOpportunity: (id: string, stageId: string) =>
      setOpportunities((current) =>
        current.map((item) => (item.id === id ? { ...item, stageId } : item)),
      ),
  };
}
