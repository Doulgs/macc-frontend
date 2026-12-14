'use client';

import { CircleCheck } from 'lucide-react';
import type { ImportResult } from '../core/catalog-import.service';

export function ResultStep({ result }: { result: ImportResult }) {
  const stats = [
    { label: 'Cadastrados', value: result.created, tone: 'bg-success-surface text-success' },
    { label: 'Atualizados', value: result.updated, tone: 'bg-accent text-primary' },
    { label: 'Ignorados', value: result.skipped, tone: 'bg-surface-subtle text-muted-foreground' },
  ];
  return (
    <div role="status" className="grid justify-items-center gap-6 py-6 text-center">
      <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-success-surface text-success"><CircleCheck size={32} /></span>
      <div>
        <h3 className="text-lg font-semibold">Importação concluída</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {result.items.length} {result.items.length === 1 ? 'item processado' : 'itens processados'}
          {result.supplierId ? ' e vinculados ao fornecedor.' : '.'}
        </p>
      </div>
      <dl className="grid w-full max-w-lg grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className={'rounded-2xl px-4 py-4 ' + stat.tone}>
            <dt className="text-xs font-medium">{stat.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
