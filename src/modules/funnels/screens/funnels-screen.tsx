'use client';
import { useState } from 'react';
import { Columns3, Plus } from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { ModalPresence } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/feedback';
import { useWorkspace } from '@/contexts/workspace';
import { useFunnelDraft } from '../hooks/use-funnel-draft';
import { FunnelColumn } from '../components/funnel-column';
import { FunnelStageEditor } from '../components/funnel-stage-editor';
import type { FunnelStage } from '../types/funnel.types';
export function FunnelsScreen() {
  const { can, feature } = useWorkspace();
  const draft = useFunnelDraft();
  const [editing, setEditing] = useState<FunnelStage | 'new' | null>(null);
  if (!can('sales.read') || !feature('SALES'))
    return (
      <EmptyState
        title="Acesso restrito"
        detail="Seu workspace não tem acesso ao módulo comercial."
      />
    );
  const editable = can('sales.write');
  return (
    <>
      <PageHeading
        eyebrow="Comercial"
        title="Funil"
        subtitle="Organize etapas e visualize suas oportunidades."
        actions={
          editable && (
            <Button type="button" onClick={() => setEditing('new')}>
              <Plus size={17} />
              Nova etapa
            </Button>
          )
        }
      />
      <div className="mb-5 flex items-start gap-3 rounded-2xl bg-info-surface px-4 py-3 text-sm text-info">
        <Columns3 size={19} className="mt-0.5 shrink-0" />
        <p>
          Prévia do funil. As alterações ficam disponíveis durante esta visita e não são salvas ao
          recarregar ou trocar de workspace.
        </p>
      </div>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {draft.stages.map((stage) => (
          <FunnelColumn
            key={stage.id}
            stage={stage}
            stages={draft.stages}
            items={draft.opportunities.filter((item) => item.stageId === stage.id)}
            editable={editable}
            onEdit={() => setEditing(stage)}
            onAdd={(title) => draft.addOpportunity(title, stage.id)}
            onMove={draft.moveOpportunity}
          />
        ))}
      </div>
      <ModalPresence>
        {editing && (
          <FunnelStageEditor
            stage={editing === 'new' ? undefined : editing}
            onSave={draft.saveStage}
            onClose={() => setEditing(null)}
          />
        )}
      </ModalPresence>
    </>
  );
}
