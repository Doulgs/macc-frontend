'use client';
import { PickerIcon } from '@/components/ui/icon-picker';
import { CatalogItemCell } from './catalog-item-cell';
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
  copyRowId = true,
  onOpenRow,
}: {
  rows: ApiRow[];
  columns: ColumnSpec[];
  detailRoute?: string;
  actions?: (row: ApiRow) => React.ReactNode;
  sort?: string;
  sortBy?: (id: string) => void;
  copyRowId?: boolean;
  onOpenRow?: (row: ApiRow) => void;
}) {
  const { workspace } = useWorkspace();
  const tableColumns = useMemo<ColumnDef<ApiRow>[]>(() => {
    const fields: ColumnDef<ApiRow>[] = columns.map((column) => ({
      id: column.key,
      header: column.label,
      accessorFn: (row) => rowValue(row, column.key, column.aliases),
      cell: ({ getValue, row }) => {
        const value = getValue();
        const icon = row.original.icon;
        const color = row.original.color;
        const name = column.key === 'name' && (typeof icon === 'string' || typeof color === 'string')
          ? <span className="inline-flex items-center gap-2">
              <span style={{ color: typeof color === 'string' ? color : undefined }}>
                <PickerIcon value={typeof icon === 'string' ? icon : undefined} size={16} />
              </span>
              {String(value ?? rowName(row.original))}
            </span>
          : undefined;
        switch (column.type) {
          case 'money':
            return money(value, String(row.original.currency ?? workspace.currency));
          case 'date':
            return dateLabel(value, workspace.timezone);
          case 'status':
            return <StatusBadge value={value} />;
          case 'catalog-item':
            return (
              <CatalogItemCell
                id={row.original.id}
                onOpen={onOpenRow ? () => onOpenRow(row.original) : undefined}
                title={String(value ?? rowName(row.original))}
                description={typeof row.original.complement === 'string' ? row.original.complement : undefined}
                imageKey={typeof row.original.imageKey === 'string' ? row.original.imageKey : undefined}
                icon={typeof icon === 'string' ? icon : undefined}
              />
            );
          case 'link':
            return (
              <Link href={detailRoute + '/' + row.original.id}>
                {name ?? String(value ?? rowName(row.original))}
              </Link>
            );
          case 'kind':
            return labels[String(value)] ?? String(value ?? '—');
          default:
            return name ?? String(value ?? '—');
        }
      },
    }));
    fields.push({
      id: 'actions',
      header: () => <span className="sr-only">Menu de opções</span>,
      cell: ({ row }) => actions
        ? actions(row.original)
        : <List.Actions id={copyRowId ? row.original.id : undefined} />,
    });
    return fields;
  }, [columns, actions, workspace, detailRoute, copyRowId, onOpenRow]);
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
  const centered = new Set(columns.filter((column) => column.align === 'center').map((column) => column.key));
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
                      header.column.id === 'actions' ? 'w-12 text-right'
                        : centered.has(header.column.id) ? 'text-center'
                        : numeric.has(header.column.id) ? 'text-right tabular-nums' : undefined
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
              <tr
                className={onOpenRow ? 'cursor-pointer' : undefined}
                onClick={onOpenRow ? (event) => {
                  if (!(event.target instanceof Element) ||
                    event.target.closest('a, button, input, select, textarea, [role="menu"], [role="menuitem"]') ||
                    window.getSelection()?.toString()) return;
                  onOpenRow(row.original);
                } : undefined}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={
                      cell.column.id === 'actions'
                        ? 'w-12 text-right'
                        : centered.has(cell.column.id)
                          ? 'text-center whitespace-nowrap tabular-nums'
                          : numeric.has(cell.column.id)
                            ? 'text-right whitespace-nowrap tabular-nums'
                            : 'max-w-80 break-words'
                    }
                    data-label={cell.column.id === 'actions' ? 'Menu de opções' : String(cell.column.columnDef.header ?? '')}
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
