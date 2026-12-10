'use client';
import { List } from '@/components/ui/list';
import { useMemo } from 'react';
import Link from 'next/link';
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { ApiRow } from '@/api';
import { dateLabel, money } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import { labels } from '../constants/resource-definitions.constants';
import { rowName } from '../utils/row-name';
import { rowValue } from '../utils/row-value';
import { type ColumnSpec } from '../types/resource-definitions.types';

export function StatusBadge({ value }: { value: unknown }) {
  const status = String(value ?? '—');
  const tint = ['ACTIVE', 'PAID', 'CONFIRMED', 'APPROVED', 'PUBLISHED'].includes(status)
    ? ' bg-success-surface text-success'
    : ['CANCELED', 'OVERDUE', 'REJECTED', 'REVOKED', 'REVERSED', 'FAILED'].includes(status)
      ? ' bg-danger-surface text-danger'
      : ['PARTIAL', 'SCHEDULED', 'SUBMITTED', 'PENDING'].includes(status)
        ? ' bg-warning-surface text-warning'
        : ' bg-muted text-muted-foreground';
  return (
    <span
      className={
        'badge inline-flex min-h-6 w-max items-center gap-1.5 rounded-md px-2 py-1 text-xs leading-4 font-medium' +
        tint
      }
    >
      {labels[status] ?? status}
    </span>
  );
}

export function EntityTable({
  rows,
  columns,
  detailRoute,
  actions,
  sort,
  sortBy,
}: {
  rows: ApiRow[];
  columns: ColumnSpec[];
  detailRoute?: string;
  actions?: (row: ApiRow) => React.ReactNode;
  sort?: string;
  sortBy?: (id: string) => void;
}) {
  const { workspace } = useWorkspace();
  const tableColumns = useMemo<ColumnDef<ApiRow>[]>(() => {
    const fields: ColumnDef<ApiRow>[] = columns.map((column) => ({
      id: column.key,
      header: column.label,
      accessorFn: (row) => rowValue(row, column.key, column.aliases),
      cell: ({ getValue, row }) => {
        const value = getValue();
        switch (column.type) {
          case 'money':
            return money(value, String(row.original.currency ?? workspace.currency));
          case 'date':
            return dateLabel(value, workspace.timezone);
          case 'status':
            return <StatusBadge value={value} />;
          case 'link':
            return (
              <Link href={detailRoute + '/' + row.original.id}>
                {String(value ?? rowName(row.original))}
              </Link>
            );
          case 'kind':
            return labels[String(value)] ?? String(value ?? '—');
          default:
            return String(value ?? '—');
        }
      },
    }));
    if (actions)
      fields.push({
        id: 'actions',
        header: 'Ações',
        cell: ({ row }) => actions(row.original),
      });
    return fields;
  }, [columns, actions, workspace, detailRoute]);
  // The table instance is used locally. React Compiler must not memoize its getters.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: rows,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });
  const numeric = new Set(
    columns
      .filter(
        (column) =>
          column.type === 'money' ||
          column.type === 'number' ||
          ['quantity', 'count', 'installmentNumber'].includes(column.key),
      )
      .map((column) => column.key),
  );
  const [sortField, direction] = (sort ?? '').split(',');
  return (
    <List.Body
      role="region"
      aria-label="Tabela de registros"
      tabIndex={0}
      className="table-overflow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <List.Table>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.id === sortField;
                const label = flexRender(header.column.columnDef.header, header.getContext());
                const Icon = !sorted ? ArrowUpDown : direction === 'desc' ? ArrowDown : ArrowUp;
                return (
                  <th
                    key={header.id}
                    className={
                      numeric.has(header.column.id) ? 'text-right tabular-nums' : undefined
                    }
                    scope="col"
                    aria-sort={
                      sorted ? (direction === 'desc' ? 'descending' : 'ascending') : undefined
                    }
                  >
                    {sortBy &&
                    [
                      'name',
                      'description',
                      'saleNumber',
                      'createdAt',
                      'updatedAt',
                      'effectiveDate',
                      'dueDate',
                      'periodStart',
                    ].includes(header.column.id) ? (
                      <button
                        type="button"
                        className="sort-button inline-flex min-h-5 items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
                        onClick={() => sortBy(header.column.id)}
                      >
                        {label} <Icon size={12} />
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <List.Item asChild key={row.id}>
              <tr>
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={
                      numeric.has(cell.column.id)
                        ? 'text-right whitespace-nowrap tabular-nums'
                        : 'max-w-80 break-words'
                    }
                    data-label={String(cell.column.columnDef.header ?? '')}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            </List.Item>
          ))}
        </tbody>
      </List.Table>
    </List.Body>
  );
}
