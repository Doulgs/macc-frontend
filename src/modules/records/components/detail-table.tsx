'use client';
import { List } from '@/components/ui/list';
import { EmptyState } from '@/components/ui/feedback';
import { type ApiRow } from '@/api';
import { EntityTable } from './entity-table';
import { type ColumnSpec } from '../types/resource-definitions.types';

import { rows } from '../utils/rows';

export function DetailTable({
  title,
  data,
  columns,
  actions,
  detailRoute,
}: {
  title: string;
  data: unknown;
  columns: ColumnSpec[];
  detailRoute?: string;
  actions?: (row: ApiRow) => React.ReactNode;
}) {
  const entries = rows(data);
  return (
    <section className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card">
      <div className="panel-title mb-4 flex flex-wrap items-start justify-between gap-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted-foreground">
        <h2>{title}</h2>
      </div>
      {entries.length ? (
        <EntityTable rows={entries} columns={columns} detailRoute={detailRoute} actions={actions ? (row) => <List.Actions id={row.id}>{actions(row)}</List.Actions> : undefined} />
      ) : (
        <EmptyState title="Sem registros" />
      )}
    </section>
  );
}
