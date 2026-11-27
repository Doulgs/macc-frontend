'use client';
import { useState } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { type Workflow } from '../types/workflows-screen.types';
import { Editor } from '../components/editor';

export function WorkflowsScreen() {
  const workspace = useWorkspace();
  const allowed = workspace.can('workflows.read') && workspace.feature('WORKFLOWS');
  const workflows = useScopedQuery<Workflow[]>('/workflows', undefined, {
    enabled: allowed,
  });
  const [selection, setSelection] = useState<{ company: string; id: string }>();
  if (!allowed)
    return (
      <EmptyState
        title="Automações indisponíveis"
        detail="Seu perfil não pode acessar automações nesta empresa."
      />
    );
  if (workflows.isPending) return <LoadingState />;
  if (workflows.isError)
    return <ErrorState error={workflows.error} retry={() => void workflows.refetch()} />;
  const selected =
    selection?.company === workspace.company.id ? selection.id : workflows.data[0]?.id;
  const initial = workflows.data.find((flow) => flow.id === selected);
  const creating = selected === 'new';
  return (
    <>
      <PageHeading
        eyebrow="Inteligência"
        title="Automações"
        subtitle="Configure avisos de vencimento e encaminhe solicitações para aprovação."
        actions={
          workspace.can('workflows.write') && (
            <Button onClick={() => setSelection({ company: workspace.company.id, id: 'new' })}>
              <Plus size={17} /> Novo fluxo
            </Button>
          )
        }
      />
      {workflows.data.length > 0 && (
        <nav className="mb-4 flex flex-wrap gap-2" aria-label="Fluxos de automação">
          {workflows.data.map((flow) => (
            <Button
              key={flow.id}
              variant={flow.id === selected ? 'primary' : 'outline'}
              aria-current={flow.id === selected ? 'page' : undefined}
              onClick={() => setSelection({ company: workspace.company.id, id: flow.id })}
            >
              {flow.name} <ChevronRight size={14} />
            </Button>
          ))}
        </nav>
      )}
      {creating || initial ? (
        <Editor
          key={workspace.company.id + ':' + selected}
          initial={initial}
          onCreated={(id) => setSelection({ company: workspace.company.id, id })}
        />
      ) : (
        <EmptyState
          title="Nenhum fluxo cadastrado"
          detail="Crie um fluxo para avisar sua equipe antes do vencimento de uma conta."
        />
      )}
    </>
  );
}
