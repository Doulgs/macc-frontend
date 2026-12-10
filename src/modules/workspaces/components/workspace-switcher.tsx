'use client';
import { errorMessage, type Workspace } from '@/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { deleteWorkspace } from '../services/workspaces.service';
import { useWorkspace } from '@/contexts/workspace';
import {
  Building2,
  Check,
  ChevronsUpDown,
  Lock,
  LockOpen,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';

export function WorkspaceSwitcher({ workspace }: { workspace: Workspace }) {
  const { session, can, feature, selectWorkspace } = useWorkspace();
  const cache = useQueryClient();
  const [creationLocked, setCreationLocked] = useState(false);
  const [target, setTarget] = useState<Workspace>();
  const manage = can('workspaces.manage');
  const canCreate = manage && feature('MULTI_WORKSPACE');
  const archive = useMutation({
    mutationFn: deleteWorkspace,
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ['session', 'current'] });
      await cache.invalidateQueries({ queryKey: ['session', session.account.id] });
      setTarget(undefined);
    },
  });
  const itemClass =
    'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-default data-disabled:opacity-45';
  const actionClass =
    'grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none data-highlighted:bg-accent data-disabled:cursor-default data-disabled:opacity-40';
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="workspace-trigger flex min-h-12 w-full min-w-0 shrink-0 items-center gap-2 rounded-xl bg-sidebar-accent px-2.5 py-2 text-left text-sidebar-foreground transition-colors hover:bg-sidebar-border data-[state=open]:bg-sidebar-border"
            aria-label={'Trocar workspace: ' + (workspace.tradeName || workspace.legalName)}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-border text-sidebar-foreground">
              <Building2 size={18} aria-hidden="true" />
            </span>
            <span className="grid min-w-0 flex-1">
              <span className="text-xs leading-4 text-sidebar-muted">Workspace ativo</span>
              <strong className="truncate text-sm leading-5">
                {workspace.tradeName || workspace.legalName}
              </strong>
            </span>
            <ChevronsUpDown size={15} className="shrink-0 text-sidebar-muted" aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="dropdown-content z-[60] max-h-[min(60vh,360px)] w-[var(--radix-dropdown-menu-trigger-width)] max-w-[var(--radix-dropdown-menu-content-available-width)] overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-popover"
            align="start"
            sideOffset={8}
          >
            <DropdownMenu.Label className="dropdown-label px-3 py-2 text-xs font-medium text-muted-foreground">
              Workspaces
            </DropdownMenu.Label>
            <DropdownMenu.RadioGroup
              value={workspace.id}
              onValueChange={(id) => void selectWorkspace(id)}
            >
              {session.workspaces.map((item) => (
                <div key={item.id} role="presentation" className="flex items-center gap-0.5">
                  <DropdownMenu.RadioItem className={itemClass + ' min-w-0 flex-1'} value={item.id}>
                    <Building2 size={14} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.tradeName || item.legalName}</span>
                    <DropdownMenu.ItemIndicator className="ml-auto shrink-0 text-primary">
                      <Check size={14} aria-hidden="true" />
                    </DropdownMenu.ItemIndicator>
                  </DropdownMenu.RadioItem>
                  <DropdownMenu.Item
                    asChild={manage}
                    disabled={!manage}
                    className={actionClass}
                    aria-label={'Configurar ' + (item.tradeName || item.legalName)}
                  >
                    {manage ? (
                      <Link href={'/configuracoes/workspaces?editar=' + item.id}>
                        <Settings size={15} aria-hidden="true" />
                      </Link>
                    ) : (
                      <Settings size={15} aria-hidden="true" />
                    )}
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className={actionClass + ' text-danger'}
                    disabled={!manage || item.isPrimary}
                    aria-label={'Excluir ' + (item.tradeName || item.legalName)}
                    title={item.isPrimary ? 'O workspace principal está protegido' : undefined}
                    onSelect={() => {
                      archive.reset();
                      setTarget(item);
                    }}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </DropdownMenu.Item>
                </div>
              ))}
            </DropdownMenu.RadioGroup>
            <DropdownMenu.Separator className="my-1 border-t border-border" />
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href="/configuracoes/workspaces">
                <Settings size={15} aria-hidden="true" /> Gerenciar workspaces
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.CheckboxItem
              checked={creationLocked}
              disabled={!canCreate}
              onCheckedChange={setCreationLocked}
              onSelect={(event) => event.preventDefault()}
              className={itemClass}
            >
              {creationLocked || !canCreate ? (
                <Lock size={15} aria-hidden="true" />
              ) : (
                <LockOpen size={15} aria-hidden="true" />
              )}
              Bloquear criação
            </DropdownMenu.CheckboxItem>
            {canCreate && !creationLocked ? (
              <DropdownMenu.Item asChild className={itemClass}>
                <Link href="/configuracoes/workspaces?novo=1">
                  <Plus size={16} aria-hidden="true" /> Novo workspace
                </Link>
              </DropdownMenu.Item>
            ) : (
              <DropdownMenu.Item disabled className={itemClass}>
                <Plus size={16} aria-hidden="true" /> Novo workspace
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {target && (
        <Dialog
          open
          busy={archive.isPending}
          onOpenChange={(open) => {
            if (!open) setTarget(undefined);
          }}
          title="Excluir workspace"
          description={`O workspace “${target.tradeName || target.legalName}” será excluído permanentemente.`}
        >
          {archive.isError && (
            <p role="alert" className="mb-3 text-sm text-danger">
              {errorMessage(archive.error)}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={archive.isPending}
              onClick={() => setTarget(undefined)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              loading={archive.isPending}
              onClick={() => archive.mutate(target.id)}
            >
              Excluir workspace
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
