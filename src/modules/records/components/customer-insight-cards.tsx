'use client';

import Link from 'next/link';
import Decimal from 'decimal.js';
import {
  AlertTriangle, Check, FileText, Flag, LineChart, MessageSquarePlus, ShoppingCart, Target,
  TrendingDown, TrendingUp,
} from 'lucide-react';
import type { ApiRow } from '@/api';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/contexts/workspace';
import { civilDate, cn, currentMonth, dateLabel, money } from '@/utils';
import { interactionFields, planFields } from '../constants/customer-profile.constants';
import { rows } from '../utils/rows';
import { revenueFields, type OpenCustomerEditor } from './customer-account-overview';

const dayMs = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / dayMs);
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value);

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="my-auto text-sm text-muted-foreground">{children}</p>;
}

export function CustomerUpcomingDeadlines({ row, horizonDays = 30 }: { row: ApiRow; horizonDays?: number }) {
  const { workspace } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const limit = new Date(Date.parse(today) + horizonDays * dayMs).toISOString().slice(0, 10);
  const objectives = rows(row.objectives);
  const items = [
    ...objectives.map((item) => ({ item, kind: 'Ação', Icon: Target })),
    ...rows(row.milestones).map((item) => ({ item, kind: 'Marco', Icon: Flag })),
  ].filter(({ item }) => !item.completed && isDate(item.dueDate) && item.dueDate.slice(0, 10) <= limit)
    // Overdue first (oldest first), then upcoming by date.
    .sort((a, b) => String(a.item.dueDate).localeCompare(String(b.item.dueDate)));

  if (!items.length) return <Empty>Nada vencendo nos próximos {horizonDays} dias.</Empty>;

  return (
    <ul className="divide-y divide-border">
      {items.map(({ item, kind, Icon }) => {
        const due = String(item.dueDate).slice(0, 10);
        const days = daysBetween(today, due);
        const late = days < 0;
        const objective = item.objectiveId ? objectives.find(({ id }) => id === item.objectiveId) : undefined;
        return (
          <li key={kind + item.id} className="flex min-w-0 items-center gap-3 py-2">
            <span aria-hidden="true" className={cn('grid size-8 shrink-0 place-items-center rounded-lg',
              late ? 'bg-warning-surface text-warning' : 'bg-primary/10 text-primary')}>
              {late ? <AlertTriangle size={15} /> : <Icon size={15} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={String(item.name)}>{String(item.name)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {kind}{objective ? ' · ' + String(objective.name) : ''}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <time dateTime={due} className="block text-xs tabular-nums">{dateLabel(due, workspace.timezone)}</time>
              <span className={cn('text-xs', late ? 'font-medium text-warning' : 'text-muted-foreground')}>
                {late ? `Atrasado há ${-days} ${days === -1 ? 'dia' : 'dias'}` : days === 0 ? 'Hoje' : `Em ${days} ${days === 1 ? 'dia' : 'dias'}`}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CustomerObjectivesProgress({ row }: { row: ApiRow }) {
  const { workspace } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const objectives = rows(row.objectives);
  if (!objectives.length) return <Empty>Sem ações cadastradas.</Empty>;

  const done = objectives.filter((item) => item.completed).length;
  const late = objectives.filter((item) => !item.completed && isDate(item.dueDate) && item.dueDate.slice(0, 10) < today).length;
  const active = objectives.length - done - late;
  const milestones = rows(row.milestones).filter((item) => item.objectiveId);
  const milestonesDone = milestones.filter((item) => item.completed).length;
  const segments = [
    { label: 'Concluídas', value: done, bar: 'bg-success', dot: 'bg-success' },
    { label: 'Em andamento', value: active, bar: 'bg-primary', dot: 'bg-primary' },
    { label: 'Atrasadas', value: late, bar: 'bg-warning', dot: 'bg-warning' },
  ];

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums">{Math.round(done / objectives.length * 100)}%</span>
        <span className="text-xs text-muted-foreground">{done} de {objectives.length} ações concluídas</span>
      </div>
      <div role="img" aria-label={segments.map(({ label, value }) => `${label}: ${value}`).join(', ')}
        className="flex h-2.5 overflow-hidden rounded-full bg-surface-subtle">
        {segments.map(({ label, value, bar }) => value > 0 && (
          <span key={label} className={bar} style={{ width: (value / objectives.length * 100) + '%' }} />
        ))}
      </div>
      <dl className="mt-auto grid grid-cols-3 gap-2">
        {segments.map(({ label, value, dot }) => (
          <div key={label} className="min-w-0">
            <dt className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-sm', dot)} />{label}
            </dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {milestones.length > 0 && (
        <p className="text-xs text-muted-foreground">
          <Check size={12} className="mr-1 inline" aria-hidden="true" />
          {milestonesDone} de {milestones.length} marcos das ações concluídos
        </p>
      )}
    </div>
  );
}

export function CustomerMrrVariation({ row }: { row: ApiRow }) {
  const { workspace } = useWorkspace();
  const current = currentMonth(workspace.timezone).startDate;
  const entries = rows(row.mrr);
  const monthsBack = (months: number) => {
    const date = new Date(current.slice(0, 7) + '-01T12:00:00Z');
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - months, 1)).toISOString().slice(0, 10);
  };
  const at = (date: string) => entries.find((entry) => entry.periodStart === date);
  const latest = at(current);
  if (!latest) return <Empty>Sem MRR registrado no mês atual.</Empty>;

  const comparisons = [3, 6, 12].map((months) => {
    const base = at(monthsBack(months));
    const variation = base && Number(base.amount) > 0
      ? new Decimal(String(latest.amount)).minus(String(base.amount)).div(String(base.amount)).mul(100).toNumber()
      : undefined;
    return { months, base, variation };
  });

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div>
        <p className="text-2xl font-semibold tabular-nums">{money(latest.amount, workspace.currency)}</p>
        <p className="text-xs text-muted-foreground">MRR do mês atual</p>
      </div>
      <ul className="mt-auto grid grid-cols-3 gap-2">
        {comparisons.map(({ months, base, variation }) => {
          const up = variation !== undefined && variation > 0;
          const down = variation !== undefined && variation < 0;
          const Icon = down ? TrendingDown : TrendingUp;
          return (
            <li key={months} className="min-w-0 rounded-xl bg-surface-subtle p-2.5">
              <p className="text-xs text-muted-foreground">{months} meses</p>
              {variation === undefined ? (
                <p className="text-sm text-muted-foreground" title={base ? 'MRR base igual a zero' : 'Sem registro no mês de comparação'}>—</p>
              ) : (
                <p className={cn('flex items-center gap-1 text-sm font-semibold tabular-nums', up ? 'text-success' : down ? 'text-danger' : 'text-foreground')}>
                  <Icon size={14} aria-hidden="true" />
                  {variation === 0 ? 'Estável' : variation.toLocaleString('pt-BR', { maximumFractionDigits: 1, signDisplay: 'always' }) + '%'}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CustomerDelinquency({ row }: { row: ApiRow }) {
  const { workspace } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const overdue = rows(row.receivables).filter((entry) => Number(entry.outstandingAmount) > 0
    && isDate(entry.dueDate) && entry.dueDate.slice(0, 10) < today)
    .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
  if (!overdue.length) {
    return (
      <div className="my-auto flex items-center gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-success-surface text-success"><Check size={16} /></span>
        <p className="text-sm">Nenhum recebível vencido.</p>
      </div>
    );
  }
  const total = overdue.reduce((sum, entry) => sum.plus(String(entry.outstandingAmount)), new Decimal(0));
  const oldest = String(overdue[0].dueDate).slice(0, 10);
  const days = daysBetween(oldest, today);

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div>
        <p className="text-2xl font-semibold text-danger tabular-nums">{money(total.toString(), workspace.currency)}</p>
        <p className="text-xs text-muted-foreground">Em atraso · {overdue.length} {overdue.length === 1 ? 'recebível' : 'recebíveis'}</p>
      </div>
      <dl className="mt-auto grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-surface-subtle p-2.5">
          <dt className="text-xs text-muted-foreground">Mais antigo</dt>
          <dd className="text-sm font-semibold tabular-nums">{dateLabel(oldest, workspace.timezone)}</dd>
        </div>
        <div className="rounded-xl bg-danger-surface p-2.5 text-danger">
          <dt className="text-xs">Maior atraso</dt>
          <dd className="text-sm font-semibold tabular-nums">{days} {days === 1 ? 'dia' : 'dias'}</dd>
        </div>
      </dl>
    </div>
  );
}

export function CustomerQuickActions({ open }: { open: OpenCustomerEditor }) {
  const { workspace, can, feature } = useWorkspace();
  const editable = can('customer.write');
  const actions = [
    editable && { label: 'Registrar interação', Icon: MessageSquarePlus,
      onClick: () => open('interactions', 'Registrar interação', interactionFields, undefined, true) },
    editable && { label: 'Nova ação', Icon: Target,
      onClick: () => open('objectives', 'Nova ação', planFields, undefined, true) },
    editable && can('financial.read') && can('financial.write') && feature('FINANCIAL_CORE') && {
      label: 'Registrar MRR', Icon: LineChart,
      onClick: () => open('mrr', 'Registrar MRR', revenueFields, undefined, true,
        { periodStart: currentMonth(workspace.timezone).startDate }) },
    can('sales.read') && can('sales.write') && feature('SALES') && { label: 'Nova venda', Icon: ShoppingCart, href: '/vendas?novo=1' },
    can('budget.read') && can('budget.write') && feature('BUDGETS') && { label: 'Novo orçamento', Icon: FileText, href: '/orcamentos?novo=1' },
  ].filter((action) => !!action);

  if (!actions.length) return <Empty>Sem ações disponíveis para o seu perfil.</Empty>;

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2">
      {actions.map((action) => {
        const content = <><action.Icon size={16} aria-hidden="true" /><span className="truncate">{action.label}</span></>;
        const className = 'h-auto min-h-10 justify-start';
        return 'href' in action && action.href ? (
          <Button key={action.label} variant="outline" size="small" className={className} asChild>
            <Link href={action.href}>{content}</Link>
          </Button>
        ) : (
          <Button key={action.label} variant="outline" size="small" className={className}
            onClick={'onClick' in action ? action.onClick : undefined}>{content}</Button>
        );
      })}
    </div>
  );
}

