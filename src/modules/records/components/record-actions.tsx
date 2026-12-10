'use client';
import { Archive, ArrowDownToLine, ArrowUpRight, CircleCheck, CircleX, FileCheck, ListChecks, Lock, Pencil, Play, RotateCcw, Send, Tags } from 'lucide-react';
import { useState } from 'react';
import { RecordCategoriesDialog } from './record-categories-dialog';
import Link from 'next/link';
import { List } from '@/components/ui/list';
import { Button } from '@/components/ui/button';
import { type ApiRow } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { rowName } from '../utils/row-name';
import { type ResourceSpec } from '../types/resource-definitions.types';

import { type Editor } from '../types/resource-screen.types';
import { actionEditor } from '../utils/action-editor';

const commandIcons: Record<string, typeof CircleCheck> = {
  confirm: CircleCheck, cancel: CircleX, reverse: RotateCcw, submit: Send,
  approve: FileCheck, reject: CircleX, activate: Play, close: Lock,
  archive: Archive, payments: ArrowDownToLine,
};

export function RecordActions({
  spec,
  row,
  open,
  isDetail = false,
}: {
  spec: ResourceSpec;
  row: ApiRow;
  open: (editor: Editor) => void;
  isDetail?: boolean;
}) {
  const { can } = useWorkspace();
  const [showCategories, setShowCategories] = useState(false);
  const canCategorize = can(spec.write) && spec.path !== '/categories';
  const categoriesDialog = showCategories && (
    <RecordCategoriesDialog resource={spec.path} id={row.id} title={rowName(row)}
      onClose={() => setShowCategories(false)} />
  );
  const advanced = spec.path === '/sales' || spec.path === '/budgets';
  const canEdit =
    can(spec.write) &&
    (advanced
      ? isDetail && ['DRAFT', 'REJECTED'].includes(String(row.status))
      : spec.editFields ||
        (isDetail &&
          ((spec.path === '/transactions' && ['DRAFT', 'SCHEDULED'].includes(String(row.status))) ||
            (['/payables', '/receivables'].includes(spec.path) &&
              ['OPEN', 'OVERDUE', 'PENDING'].includes(String(row.status))))));
  const actions =
    spec.actions?.filter(
      (action) =>
        can(action.permission) &&
        (!action.statuses || action.statuses.includes(String(row.status))),
    ) ?? [];
  if (isDetail && !canCategorize && !canEdit && !actions.length)
    return <span className="muted text-muted-foreground">—</span>;
  const editFields =
    spec.editFields ??
    spec.fields.filter((field) =>
      spec.path === '/transactions'
        ? field.key !== 'type'
        : ['/payables', '/receivables'].includes(spec.path)
          ? field.key !== 'originalAmount'
          : true,
    );
  if (!isDetail)
    return (
      <>
        <List.Actions id={row.id} label={'Menu de opções de ' + rowName(row)}>
          {spec.detailRoute && (
            <List.Action asChild>
              <Link href={spec.detailRoute + '/' + row.id}><ArrowUpRight aria-hidden="true" /> Ver detalhes</Link>
            </List.Action>
          )}
          {canEdit && (
            <List.Action
              onSelect={() =>
                open({
                  title: 'Editar registro',
                  path: spec.path + '/' + row.id,
                  fields: editFields,
                  method: 'patch',
                  row,
                  includeVersion: advanced,
                })
              }
            >
              <Pencil aria-hidden="true" /> Editar registro
            </List.Action>
          )}
          {canCategorize && <List.Action onSelect={() => setShowCategories(true)}><Tags aria-hidden="true" /> Categorias</List.Action>}
          {actions.map((action) => {
            const Icon = commandIcons[action.command] ?? ListChecks;
            return (
              <List.Action
                key={action.command}
                className={action.destructive ? 'text-danger' : undefined}
                onSelect={() => open(actionEditor(spec, row, action))}
              >
                <Icon aria-hidden="true" /> {action.label}
              </List.Action>
            );
          })}
        </List.Actions>
        {categoriesDialog}
      </>
    );
  return (
    <>
      <div className="table-actions flex flex-wrap items-center gap-2">
        {spec.detailRoute && !isDetail && (
          <Button asChild variant="outline" size="small">
            <Link href={spec.detailRoute + '/' + row.id}>Detalhes</Link>
          </Button>
        )}
        {canEdit && (
          <Button
            variant="outline"
            size="small"
            onClick={() =>
              open({
                title: 'Editar registro',
                path: spec.path + '/' + row.id,
                fields: editFields,
                method: 'patch',
                row,
                collection:
                  spec.path === '/sales' ? 'items' : spec.path === '/budgets' ? 'lines' : undefined,
                includeVersion: advanced,
              })
            }
          >
            Editar
          </Button>
        )}
        {canCategorize && (
          <Button type="button" size="small" variant="outline" onClick={() => setShowCategories(true)}>Categorias</Button>
        )}
        {actions.map((action) => (
          <Button
            key={action.command}
            size="small"
            variant={action.destructive ? 'danger' : 'outline'}
            onClick={() => open(actionEditor(spec, row, action))}
          >
            {action.label}
          </Button>
        ))}
      </div>
      {categoriesDialog}
    </>
  );
}
