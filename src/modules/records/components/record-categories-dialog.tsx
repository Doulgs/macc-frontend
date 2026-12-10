'use client';

import { useState } from 'react';
import { Tags } from 'lucide-react';
import { api, errorMessage, workspaceHeaders } from '@/api';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { Input } from '@/components/ui/fields';
import { PickerIcon } from '@/components/ui/icon-picker';
import { useRefreshWorkspace, useScopedQuery, useWorkspace } from '@/contexts/workspace';

type Choice = {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  status: string;
  selected: boolean;
};

export function RecordCategoriesDialog({ resource, id, title, onClose }: {
  resource: string;
  id: string;
  title: string;
  onClose: () => void;
}) {
  const { workspace } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const path = '/categories/links' + resource + '/' + id;
  const query = useScopedQuery<{ items: Choice[] }>(path);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState<string[]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const items = query.data?.items ?? [];
  const selection = draft ?? items.filter((item) => item.selected).map((item) => item.id);
  const matching = items.filter((item) => item.name.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR')));

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api.put(path, { categoryIds: selection }, { headers: workspaceHeaders(workspace.id) });
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
      return;
    }
    void refresh();
    onClose();
  }

  return (
    <Dialog open onOpenChange={onClose} title="Categorias do registro" description={title} icon={<Tags />} busy={busy} composed>
      <DialogBody className="grid gap-3">
        <Input aria-label="Buscar categorias" placeholder="Buscar categorias…" value={search} onChange={(event) => setSearch(event.target.value)} />
        {query.isPending ? <LoadingState /> : query.isError ? (
          <ErrorState error={query.error} retry={() => void query.refetch()} />
        ) : !matching.length ? <EmptyState title="Nenhuma categoria encontrada" /> : (
          <div className="grid gap-1">
            {matching.map((item) => {
              const checked = selection.includes(item.id);
              return (
                <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 hover:bg-accent">
                  <input type="checkbox" className="size-4 accent-primary" checked={checked}
                    disabled={busy || (!checked && (selection.length >= 50 || item.status !== 'ACTIVE'))}
                    onChange={(event) => setDraft(event.target.checked
                      ? [...selection, item.id] : selection.filter((value) => value !== item.id))} />
                  <span style={{ color: item.color }}><PickerIcon value={item.icon} /></span>
                  <span>{item.name}</span>
                </label>
              );
            })}
          </div>
        )}
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>Cancelar</Button>
        <Button type="button" onClick={() => void save()} loading={busy} disabled={!draft || !query.isSuccess}>Salvar categorias</Button>
      </DialogFooter>
    </Dialog>
  );
}
