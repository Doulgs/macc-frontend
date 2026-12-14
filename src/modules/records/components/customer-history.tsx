'use client';

import Link from 'next/link';
import { Flag, LineChart, MessageSquare, ShoppingCart, Target, type LucideIcon } from 'lucide-react';
import type { ApiRow } from '@/api';
import { EmptyState } from '@/components/ui/feedback';
import { useWorkspace } from '@/contexts/workspace';
import { civilDate, cn, dateLabel, money } from '@/utils';
import { labels } from '../constants/resource-definitions.constants';
import { rows } from '../utils/rows';

type HistoryEvent = {
  id: string;
  date: string;
  Icon: LucideIcon;
  tone: string;
  title: React.ReactNode;
  detail?: string;
};

export function CustomerHistory({ row }: { row: ApiRow }) {
  const { workspace, can, feature } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const currency = (value: unknown, code?: unknown) => money(value, String(code ?? workspace.currency));
  const text = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value) : '';

  const events: HistoryEvent[] = [
    ...rows(row.interactions).map((item) => ({
      id: 'interaction:' + item.id, date: text(item.occurredAt), Icon: MessageSquare, tone: 'bg-accent text-accent-foreground',
      title: 'Interação' + (item.channel ? ' · ' + (labels[text(item.channel)] ?? text(item.channel)) : ''),
      detail: text(item.description),
    })),
    ...(can('sales.read') ? rows(row.sales) : []).map((sale) => ({
      id: 'sale:' + sale.id, date: text(sale.saleDate), Icon: ShoppingCart, tone: 'bg-success-surface text-success',
      title: <Link href={'/vendas/' + sale.id} className="hover:underline">Venda {text(sale.saleNumber)}</Link>,
      detail: currency(sale.total, sale.currency) + (sale.status ? ' · ' + (labels[text(sale.status)] ?? text(sale.status)) : ''),
    })),
    ...(can('financial.read') && feature('FINANCIAL_CORE') ? rows(row.mrr) : []).map((entry) => ({
      id: 'mrr:' + entry.id, date: text(entry.periodStart), Icon: LineChart, tone: 'bg-primary/10 text-primary',
      title: 'MRR registrado', detail: currency(entry.amount),
    })),
    ...rows(row.objectives).map((objective) => ({
      id: 'objective:' + objective.id, date: text(objective.dueDate), Icon: Target, tone: 'bg-primary/10 text-primary',
      title: 'Ação · ' + text(objective.name), detail: objective.completed ? 'Concluído' : 'Prazo encerrado',
    })),
    ...rows(row.milestones).map((milestone) => ({
      id: 'milestone:' + milestone.id, date: text(milestone.dueDate), Icon: Flag,
      tone: milestone.completed ? 'bg-success-surface text-success' : 'bg-muted text-muted-foreground',
      title: 'Marco · ' + text(milestone.name), detail: milestone.completed ? 'Concluído' : 'Prazo encerrado',
    })),
  // Only what already happened: future deadlines stay in the objective cards.
  ].filter(({ date }) => date && date <= today).sort((a, b) => b.date.localeCompare(a.date));

  if (!events.length) return <EmptyState title="Sem histórico registrado" />;

  return (
    <section aria-label="Histórico do cliente" className="rounded-2xl border border-border bg-card p-5">
      <ol className="relative grid gap-5 before:absolute before:inset-y-2 before:left-4 before:w-px before:bg-border">
        {events.map(({ id, date, Icon, tone, title, detail }) => (
          <li key={id} className="relative flex min-w-0 gap-3">
            <span aria-hidden="true" className={cn('relative grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-card', tone)}>
              <Icon size={15} />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="text-sm font-medium">{title}</p>
                <time dateTime={date} className="text-xs text-muted-foreground tabular-nums">{dateLabel(date, workspace.timezone)}</time>
              </div>
              {detail && <p className="mt-0.5 text-xs break-words whitespace-pre-wrap text-muted-foreground">{detail}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
