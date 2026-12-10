'use client';
import { SearchInput } from '@/components/ui/search-input';
import { List } from '@/components/ui/list';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Check, Plus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { ModalPresence } from '@/components/ui/dialog';
import { type Workspace } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { WorkspaceEditor } from '../components/workspace-editor';

export function WorkspacesScreen({
  startCreating = false,
  editWorkspaceId,
}: {
  startCreating?: boolean;
  editWorkspaceId?: string;
}) {
  const [search, setSearch] = useState('');
  const { workspace, session, selectWorkspace, can } = useWorkspace();
  const cache = useQueryClient();
  const router = useRouter();
  const [editing, setEditing] = useState<Workspace | null | undefined>(
    startCreating ? null : session.workspaces.find(({ id }) => id === editWorkspaceId),
  );
  const manage = can('workspaces.manage') || session.membershipRole === 'OWNER';
  async function saved(id: string) {
    setEditing(undefined);
    await cache.invalidateQueries({ queryKey: ['session'] });
    if (id && editing === null) await selectWorkspace(id);
    if (startCreating || editWorkspaceId) router.replace('/configuracoes/workspaces');
  }
  function close() {
    setEditing(undefined);
    if (startCreating || editWorkspaceId) router.replace('/configuracoes/workspaces');
  }
  return (
    <section data-layout="list-page" className="flex min-h-0 flex-col lg:h-full">
      <PageHeading
        eyebrow="Configurações"
        title="Empresas"
        actions={
          manage && (
            <Button onClick={() => setEditing(null)}>
              <Plus size={18} /> Novo workspace
            </Button>
          )
        }
      />
      <div className="workspace-caption mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground [&_code]:rounded-md [&_code]:bg-muted [&_code]:px-2 [&_code]:py-1 [&_code]:text-foreground">
        <span>Identificador da conta</span>
        <code>{session.account.slug}</code>
      </div>
      <List className="flex-1">
        <List.Header>
          <SearchInput
            aria-label="Buscar empresas"
            placeholder="Buscar empresas…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </List.Header>
        <List.Body>
          {session.workspaces
            .filter((item) =>
              ((item.tradeName ?? '') + ' ' + item.legalName)
                .toLocaleLowerCase('pt-BR')
                .includes(search.toLocaleLowerCase('pt-BR')),
            )
            .map((item) => (
              <List.Item asChild key={item.id}>
                <article
                  className="workspace-card flex flex-wrap items-center gap-4 py-5"
                  key={item.id}
                >
                  <span className="workspace-icon grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-border text-sidebar-foreground">
                    <Building2 size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{item.tradeName || item.legalName}</h2>
                    <p className="muted text-muted-foreground">
                      {item.tradeName ? item.legalName : item.currency + ' · ' + item.timezone}
                    </p>
                    {item.tradeName && (
                      <small className="muted text-muted-foreground">
                        {item.currency} · {item.timezone}
                      </small>
                    )}
                  </div>
                  <div className="card-actions mt-2 flex flex-wrap items-center gap-2">
                    {item.id === workspace.id ? (
                      <span className="badge inline-flex min-h-6 w-max items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs leading-4 font-medium text-muted-foreground badge-good bg-success-surface text-success">
                        <Check size={14} /> Ativo
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="small"
                        onClick={() => void selectWorkspace(item.id)}
                      >
                        Abrir workspace
                      </Button>
                    )}
                    {manage && (
                      <Button size="small" variant="ghost" onClick={() => setEditing(item)}>
                        Editar
                      </Button>
                    )}
                  </div>
                </article>
              </List.Item>
            ))}
        </List.Body>
      </List>
      <ModalPresence>
        {manage && editing !== undefined && (
          <WorkspaceEditor workspace={editing ?? undefined} onClose={close} onSave={saved} />
        )}
      </ModalPresence>
    </section>
  );
}
