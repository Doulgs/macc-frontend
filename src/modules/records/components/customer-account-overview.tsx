'use client';

import { useState } from 'react';
import Decimal from 'decimal.js';
import { AlertTriangle, CalendarDays, Check,  EllipsisVertical, Flag, Handshake, History, LineChart, Pencil, PhoneCall, Plus, Target } from 'lucide-react';
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ApiRow } from '@/api';
import { Button } from '@/components/ui/button';
import { DropdownMenu } from 'radix-ui';
import { List } from '@/components/ui/list';
import { MenuContent } from '@/components/ui/dropdown-menu';
import { DateRangePicker, type DateRange } from '@/components/ui/date-range-picker';
import { cn, civilDate, currentMonth, dateLabel, money } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import type { FieldSpec } from '../types/resource-definitions.types';
import { rows } from '../utils/rows';
import { planFields } from '../constants/customer-profile.constants';

export { planFields };

export type OpenCustomerEditor = (
  section: string, title: string, fields: FieldSpec[], item?: ApiRow, collection?: boolean,
  defaults?: Record<string, unknown>,
) => void;

export const revenueFields: FieldSpec[] = [
  { key: 'periodStart', label: 'Competência', type: 'date', required: true },
  { key: 'amount', label: 'MRR', type: 'amount', required: true, zero: true },
  { key: 'billedAmount', label: 'Faturamento do mês', type: 'amount', zero: true },
];
export const healthFields: FieldSpec[] = [
  { key: 'contactCadenceDays', label: 'Cadência de contato (dias)', type: 'number', min: 1, max: 365, required: true },
  { key: 'relationshipPoints', label: 'Relacionamento (0 a 15)', type: 'number', max: 15 },
  { key: 'riskPoints', label: 'Controle de riscos (0 a 20)', type: 'number', max: 20 },
];

export const opportunityFields: FieldSpec[] = [
  { key: 'name', label: 'Oportunidade', required: true },
  { key: 'amount', label: 'Valor estimado', type: 'amount', zero: true },
  { key: 'status', label: 'Situação', type: 'select', default: 'OPEN', required: true,
    options: [{ value: 'OPEN', label: 'Em aberto' }, { value: 'WON', label: 'Ganha' }, { value: 'LOST', label: 'Perdida' }] },
];

const months = new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' });
function monthLabel(date: string) {
  return months.format(new Date(date + 'T12:00:00Z'));
}

export function CustomerMrr({ row, financial, open, history = false }: {
  row: ApiRow; financial: ApiRow; open: OpenCustomerEditor; history?: boolean;
}) {
  const { workspace, can, feature } = useWorkspace();
  const entries = rows(row.mrr);
  const editable = can('customer.write') && can('financial.write');
  const current = currentMonth(workspace.timezone).startDate;
  const today = civilDate(new Date(), workspace.timezone);
  const shiftMonth = (date: string, offset: number) => {
    const month = new Date(date.slice(0, 7) + '-01T12:00:00Z');
    return new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1)).toISOString().slice(0, 10);
  };
  const presets = [30, 60, 90].map((days) => ({
    label: days + 'd',
    value: { startDate: new Date(Date.parse(today) - (days - 1) * 86_400_000).toISOString().slice(0, 10), endDate: today },
  }));
  const [period, setPeriod] = useState<DateRange>(() => presets[2].value);
  const at = (date: string) => entries.find((entry) => entry.periodStart === date);
  const latest = at(current);
  const previous = at(shiftMonth(current, -1));
  const series = [];
  for (let date = shiftMonth(period.startDate, 0); date <= period.endDate; date = shiftMonth(date, 1)) {
    const entry = at(date);
    series.push({ date, amount: entry ? Number(entry.amount) : null });
  }
  const periodMonth = shiftMonth(period.startDate, 0);
  const selected = entries.filter((entry) => typeof entry.periodStart === 'string' &&
    entry.periodStart >= periodMonth && entry.periodStart <= period.endDate && entry.amount != null);
  const totalBilled = entries.filter((entry) => typeof entry.periodStart === 'string' &&
    entry.periodStart >= current.slice(0, 4) + '-01-01' && entry.periodStart <= current && entry.billedAmount != null);
  const amount = (value: unknown) => money(value, workspace.currency);
  const delta = latest && previous && Number(previous.amount) > 0
    ? new Decimal(String(latest.amount)).minus(String(previous.amount)).div(String(previous.amount)).mul(100).toNumber()
    : undefined;

  if (!can('financial.read') || !feature('FINANCIAL_CORE')) {
    return <p className="text-sm text-muted-foreground">Acesso restrito aos dados financeiros.</p>;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-semibold tabular-nums">{amount(latest?.amount)}</p>
          <p className="text-xs text-muted-foreground">
            {monthLabel(current)}
            {delta !== undefined && (' · ' + (delta === 0 ? 'Estável' : delta.toLocaleString('pt-BR', { maximumFractionDigits: 1, signDisplay: 'always' }) + '%') + ' em relação ao mês anterior')}
          </p>
        </div>
        <DateRangePicker label="Período" value={period} onValueChange={setPeriod} presets={presets}
          className="min-h-8 px-3 py-1.5 text-xs" />
      </div>
      {series.some((point) => point.amount !== null) ? (
        <div className="relative min-h-36 min-w-0 flex-1" role="group" aria-label="Evolução do MRR por competência">
          <div className="absolute inset-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ left: 8, right: 8, top: 8 }}>
              <YAxis hide domain={[0, 'auto']} />
              <XAxis dataKey="date" tickFormatter={monthLabel} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
              <Tooltip labelFormatter={(label) => monthLabel(String(label))} formatter={(value) => amount(value)} contentStyle={{ background: 'var(--card)', borderColor: 'var(--border)' }} />
              {financial.minimumMrr != null && <ReferenceLine y={Number(financial.minimumMrr)} ifOverflow="extendDomain"
                stroke="var(--warning)" strokeDasharray="4 3"
                label={{ value: 'Mín. ' + amount(financial.minimumMrr), fill: 'var(--warning)', position: 'insideTopLeft', fontSize: 11 }} />}
              <Area dataKey="amount" name="MRR" type="linear" stroke="var(--chart-income)" fill="var(--chart-income)" fillOpacity={0.15} dot />
            </AreaChart>
          </ResponsiveContainer>
          </div>
        </div>
      ) : <p className="flex-1 py-5 text-sm text-muted-foreground">Sem MRR registrado no período.</p>}
      <dl className="mt-auto grid divide-y divide-border border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          { label: 'Mês anterior', value: amount(previous?.amount), Icon: History, tone: 'bg-accent text-accent-foreground' },
          { label: 'Média dos meses selecionados', value: amount(selected.length ? selected.reduce((sum, entry) => sum.plus(String(entry.amount)), new Decimal(0)).div(selected.length).toString() : undefined), Icon: LineChart, tone: 'bg-success-surface text-success' },
          { label: 'Faturamento anual - ' + current.slice(0, 4), value: amount(totalBilled.length ? totalBilled.reduce((sum, entry) => sum.plus(String(entry.billedAmount)), new Decimal(0)).toString() : undefined), Icon: CalendarDays, tone: 'bg-primary/10 text-primary' },
        ].map(({ label, value, Icon, tone }) => (
          <div key={label} className="flex min-w-0 items-center gap-2 px-2 py-3">
            <span aria-hidden="true" className={cn('grid size-8 shrink-0 place-items-center rounded-lg', tone)}><Icon size={16} /></span>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      {history && entries.length > 0 && (
        <ul className="divide-y divide-border">
          {[...entries].reverse().map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
            <span>{monthLabel(String(entry.periodStart))}</span>
            <span>MRR {amount(entry.amount)}</span>
            <span>Faturamento {amount(entry.billedAmount)}</span>
            {editable && <Button variant="outline" size="small" onClick={() => open('mrr', 'Editar MRR', revenueFields, entry, true)}>Editar</Button>}
          </li>)}
        </ul>
      )}
    </div>
  );
}

export function CustomerMrrHistory({ row, open }: { row: ApiRow; open: OpenCustomerEditor }) {
  const { workspace, can } = useWorkspace();
  const entries = [...rows(row.mrr)].reverse();
  const editable = can('customer.write') && can('financial.write');
  const amount = (value: unknown) => money(value, workspace.currency);
  if (!entries.length) return <p className="text-sm text-muted-foreground">Sem MRR registrado.</p>;
  return (
    <ul className="divide-y divide-border text-sm">
      {entries.map((entry) => (
        <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
          <span className="font-medium">{monthLabel(String(entry.periodStart))}</span>
          <span className="tabular-nums">MRR {amount(entry.amount)}</span>
          <span className="text-muted-foreground tabular-nums">Faturamento {amount(entry.billedAmount)}</span>
          {editable && <Button variant="ghost" size="icon" aria-label={'Editar MRR de ' + monthLabel(String(entry.periodStart))}
            onClick={() => open('mrr', 'Editar MRR', revenueFields, entry, true)}><Pencil size={14} aria-hidden="true" /></Button>}
        </li>
      ))}
    </ul>
  );
}

export function CustomerHealth({ row }: { row: ApiRow }) {
  const { workspace } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const last = rows(row.interactions).map(({ occurredAt }) => occurredAt).filter(
    (value): value is string => typeof value === 'string' && value <= today,
  ).sort().at(-1);
  const cadence = Number(row.contactCadenceDays ?? 7);
  const elapsed = last ? Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000) : undefined;
  const contactPoints = elapsed === undefined ? 0 : Math.round(25 * Math.max(0, 1 - Math.max(0, elapsed - cadence) / cadence));
  const components = [
    { label: 'Contato', value: contactPoints, max: 25 },
    { label: 'Relacionamento', value: row.relationshipPoints == null ? undefined : Number(row.relationshipPoints), max: 15 },
    { label: 'Controle de riscos', value: row.riskPoints == null ? undefined : Number(row.riskPoints), max: 20 },
  ];
  const score = components.every(({ value }) => value !== undefined)
    ? Math.round(components.reduce((sum, { value }) => sum + (value ?? 0), 0) / 60 * 100)
    : undefined;
  const opportunities = rows(row.opportunities).filter((item) => item.status === 'OPEN');
  const mappedOpportunities = opportunities.filter((item) => item.amount != null);
  const opportunityValue = mappedOpportunities.reduce((sum, item) => sum.plus(String(item.amount)), new Decimal(0));
  const status = score === undefined ? 'Avaliação incompleta' : score >= 80 ? 'Saudável' : score >= 50 ? 'Atenção' : 'Em risco';
  const color = score === undefined ? 'var(--muted-foreground)' : score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--color-amber-500)' : 'var(--danger)';
  const progress = score ?? 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div role="img" aria-label={score === undefined ? status : `${score} de 100, ${status}`}
            className="relative grid size-36 shrink-0 place-items-center rounded-full p-3"
            style={{ background: `conic-gradient(${color} ${progress}%, var(--surface-subtle) 0)` }}>
            {progress > 0 && progress < 100 && [0, progress * 3.6].map((angle) => (
              <span key={angle} aria-hidden="true" className="pointer-events-none absolute inset-0"
                style={{ transform: `rotate(${angle}deg)` }}>
                <span className="absolute top-0 left-1/2 size-3 -translate-x-1/2 rounded-full"
                  style={{ backgroundColor: color }} />
              </span>
            ))}
            <div aria-hidden="true" className="relative grid size-full place-content-center rounded-full bg-layered-body text-center">
              <strong className="text-4xl leading-none font-semibold tabular-nums">{score ?? '—'}</strong>
              <span className="mt-1 text-xs text-muted-foreground">de 100</span>
            </div>
          </div>
          <p className="inline-flex max-w-full items-center gap-2 text-sm font-semibold">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: color }} />
            {status}
          </p>
        </div>
        <div className="min-w-32 flex-1 space-y-2">
          {components.map(({ label, value, max }) => (
            <div key={label}>
              <div className="flex justify-between text-xs"><span>{label}</span><span>{value ?? '—'}/{max}</span></div>
              <progress aria-label={label} value={value ?? 0} max={max} className="block h-2 w-full accent-primary" />
            </div>
          ))}
        </div>
      </div>
      <dl className="mt-auto grid divide-y divide-border border-t border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        <div className="flex min-w-0 items-start gap-2 py-3 sm:pr-4">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><PhoneCall size={16} /></span>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Último contato</dt><dd className="font-semibold">{last ? dateLabel(last) : 'Sem registro'}</dd>
            <dd className="text-xs text-muted-foreground">
              {elapsed === undefined ? '' : elapsed === 0 ? 'Hoje · ' : `Há ${elapsed} ${elapsed === 1 ? 'dia' : 'dias'} · `}
              Cadência de {cadence} dias
            </dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-2 py-3 sm:pl-4">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Handshake size={16} /></span>
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Oportunidades</dt>
            <dd className="font-semibold">{opportunities.length} em aberto</dd>
            <dd className="text-xs text-muted-foreground">
              {mappedOpportunities.length ? money(opportunityValue.toString(), workspace.currency) : 'Sem valor mapeado'}
            </dd>
          </div>
        </div>
      </dl>
    </div>
  );
}

export function fieldsForMilestone(row: ApiRow): FieldSpec[] {
  return [...planFields, {
    key: 'objectiveId', label: 'Ação associada', type: 'select',
    options: rows(row.objectives).map((objective) => ({ value: objective.id, label: String(objective.name) })),
  }];
}

export function CustomerAccountPlan({ row, open, general = false, objectiveId }: {
  row: ApiRow; open: OpenCustomerEditor; general?: boolean; objectiveId?: string;
}) {
  const { workspace, can } = useWorkspace();
  const editable = can('customer.write');
  const objectives = rows(row.objectives);
  const milestones = rows(row.milestones);
  const today = civilDate(new Date(), workspace.timezone);
  const milestoneFields = fieldsForMilestone(row);

  const isLate = (item: ApiRow) => !item.completed && typeof item.dueDate === 'string' && item.dueDate < today;

  function emptyState(Icon: typeof Flag, text: string) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-5 text-sm text-muted-foreground">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground"><Icon size={16} /></span>
        {text}
      </div>
    );
  }

  function timeline(items: ApiRow[], defaults?: Record<string, unknown>) {
    const add = editable && (
      <Button variant="outline" size="icon" aria-label="Adicionar marco" className="size-8 min-h-8 rounded-full"
        onClick={() => open('milestones', 'Novo marco', milestoneFields, undefined, true, defaults)}>
        <Plus size={16} aria-hidden="true" />
      </Button>
    );
    if (!items.length) return (
      <div className="my-auto flex items-center gap-3">
        <div className="min-w-0 flex-1">{emptyState(Flag, 'Sem marcos cadastrados.')}</div>
        {add}
      </div>
    );
    const ordered = [
      ...items.map((item) => ({ id: item.id, date: String(item.dueDate), item })),
      { id: 'today', date: today, item: undefined },
    ].sort((a, b) => a.date.localeCompare(b.date));
    return (
      <div className="-mx-1 my-auto overflow-x-auto px-1 pb-1">
        <ol className="relative flex min-w-max">
          <span aria-hidden="true" className="absolute inset-x-3 top-3 h-px bg-border" />
          {ordered.map(({ id, item }) => {
            if (!item) return (
              <li key={id} className="relative w-16 shrink-0">
                <span className="relative grid size-6 place-items-center rounded-full bg-primary/15 ring-4 ring-layered-body">
                  <span className="size-2 rounded-full bg-primary" />
                </span>
                <span className="mt-2 block text-xs font-semibold text-primary">Hoje</span>
              </li>
            );
            const late = isLate(item);
            const Icon = item.completed ? Check : late ? AlertTriangle : Flag;
            const content = <>
              <span className="block truncate text-sm leading-snug font-medium" title={String(item.name)}>{String(item.name)}</span>
              <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <time dateTime={String(item.dueDate)}>{dateLabel(item.dueDate, workspace.timezone)}</time>
                {item.completed
                  ? <span className="rounded-full bg-success-surface px-1.5 py-px font-medium text-success">Concluído</span>
                  : late && <span className="rounded-full bg-warning-surface px-1.5 py-px font-medium text-warning">Atrasado</span>}
              </span>
            </>;
            return (
              <li key={item.id} className="relative min-w-40 flex-[1_0_auto] pr-6">
                <span className={cn('relative grid size-6 place-items-center rounded-full border ring-4 ring-layered-body',
                  item.completed ? 'border-success/40 bg-success-surface text-success'
                    : late ? 'border-warning/40 bg-warning-surface text-warning'
                      : 'border-control-border bg-card text-muted-foreground')}>
                  <Icon size={12} aria-hidden="true" />
                </span>
                {editable ? (
                  <button type="button" aria-label={'Editar marco ' + String(item.name)}
                    onClick={() => open('milestones', 'Editar marco', milestoneFields, item, true)}
                    className="-mx-2 mt-1 block w-[calc(100%+1rem)] rounded-lg px-2 py-1 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-ring">
                    {content}
                  </button>
                ) : <div className="mt-2">{content}</div>}
              </li>
            );
          })}
          {add && <li className="sticky right-0 shrink-0 bg-layered-body pl-3">{add}</li>}
        </ol>
      </div>
    );
  }

  if (general) return timeline(milestones.filter((item) => !item.objectiveId));

  const objective = objectives.find((item) => item.id === objectiveId);
  if (!objective) return emptyState(Target, 'Ação não encontrada.');
  return <div className="flex min-h-0 flex-1 flex-col">{timeline(milestones.filter((item) => item.objectiveId === objective.id), { objectiveId: objective.id })}</div>;
}

type ActionStatus = 'done' | 'late' | 'active';

const actionStatus = {
  done: { label: 'Concluída', Icon: Check, accent: 'bg-success', tile: 'bg-success-surface text-success', ring: 'text-success' },
  late: { label: 'Atrasada', Icon: AlertTriangle, accent: 'bg-warning', tile: 'bg-warning-surface text-warning', ring: 'text-warning' },
  active: { label: 'Em andamento', Icon: Target, accent: 'bg-primary', tile: 'bg-primary/10 text-primary', ring: 'text-primary' },
} satisfies Record<ActionStatus, { label: string; Icon: typeof Target; accent: string; tile: string; ring: string }>;

function useActionStatus() {
  const { workspace } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  return (objective: ApiRow): ActionStatus => objective.completed ? 'done'
    : typeof objective.dueDate === 'string' && objective.dueDate.slice(0, 10) < today ? 'late' : 'active';
}

function ProgressRing({ value, total, className }: { value: number; total: number; className: string }) {
  const percent = total ? Math.round(value / total * 100) : 0;
  const radius = 15;
  const length = 2 * Math.PI * radius;
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}
      aria-label={value + ' de ' + total + ' marcos concluídos'} className="relative grid size-10 shrink-0 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3" className="stroke-surface-subtle" />
        <circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3" strokeLinecap="round" stroke="currentColor"
          strokeDasharray={length} strokeDashoffset={length * (1 - percent / 100)}
          className={cn('transition-[stroke-dashoffset] duration-500', className, !value && 'opacity-0')} />
      </svg>
      <span className="text-[0.625rem] font-semibold tabular-nums">{percent}%</span>
    </div>
  );
}

function ActionMenu({ row, objective, open }: { row: ApiRow; objective: ApiRow; open: OpenCustomerEditor }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="ghost" size="icon" className="size-8 min-h-8" aria-label={'Opções de ' + String(objective.name)}>
          <EllipsisVertical size={16} aria-hidden="true" />
        </Button>
      </DropdownMenu.Trigger>
      <MenuContent title="Menu de opções" align="end" sideOffset={8}>
        <List.Action onSelect={() => open('milestones', 'Novo marco da ação', fieldsForMilestone(row), undefined, true, { objectiveId: objective.id })}>
          <Plus aria-hidden="true" /> Adicionar marco
        </List.Action>
        <List.Action onSelect={() => open('objectives', 'Editar ação', planFields, objective, true)}>
          <Pencil aria-hidden="true" /> Editar ação
        </List.Action>
      </MenuContent>
    </DropdownMenu.Root>
  );
}

/** Status counts for the header of the actions card. */
export function CustomerActionsSummary({ row }: { row: ApiRow }) {
  const statusOf = useActionStatus();
  const counts = { active: 0, late: 0, done: 0 };
  rows(row.objectives).forEach((objective) => { counts[statusOf(objective)] += 1; });
  const items = (['active', 'late', 'done'] as const).filter((key) => counts[key] > 0);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Resumo das ações">
      {items.map((key) => (
        <li key={key} className={cn('flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', actionStatus[key].tile)}>
          <span className="tabular-nums">{counts[key]}</span>
          {key === 'active' ? 'em andamento' : actionStatus[key].label.toLocaleLowerCase('pt-BR') + (counts[key] > 1 ? 's' : '')}
        </li>
      ))}
    </ul>
  );
}

/** Every action (objective) of the customer in one list, each with its milestone timeline. */
export function CustomerActions({ row, open }: { row: ApiRow; open: OpenCustomerEditor }) {
  const { workspace, can } = useWorkspace();
  const today = civilDate(new Date(), workspace.timezone);
  const statusOf = useActionStatus();
  const order: Record<ActionStatus, number> = { late: 0, active: 1, done: 2 };
  const milestones = rows(row.milestones);
  const objectives = [...rows(row.objectives)].sort((a, b) => order[statusOf(a)] - order[statusOf(b)]
    || String(a.dueDate ?? '').localeCompare(String(b.dueDate ?? '')));

  if (!objectives.length) {
    return (
      <div className="my-auto flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Target size={18} /></span>
        <p className="text-sm font-medium">Nenhuma ação cadastrada</p>
        <p className="text-xs text-muted-foreground">Use &ldquo;Nova ação&rdquo; no cabeçalho deste card para criar a primeira.</p>
      </div>
    );
  }

  return (
    <ul className="-mx-1 grid min-h-0 flex-1 content-start gap-3 overflow-y-auto px-1 py-0.5">
      {objectives.map((objective) => {
        const status = statusOf(objective);
        const { Icon, accent, tile, ring, label } = actionStatus[status];
        const steps = milestones.filter((item) => item.objectiveId === objective.id);
        const completed = steps.filter((item) => item.completed).length;
        const due = typeof objective.dueDate === 'string' ? objective.dueDate.slice(0, 10) : undefined;
        const days = due ? Math.round((Date.parse(due) - Date.parse(today)) / 86_400_000) : undefined;
        const remaining = status === 'done' || days === undefined ? undefined
          : days < 0 ? `há ${-days} ${days === -1 ? 'dia' : 'dias'}`
            : days === 0 ? 'vence hoje' : `faltam ${days} ${days === 1 ? 'dia' : 'dias'}`;
        return (
          <li key={String(objective.id)} className="relative overflow-hidden rounded-xl border border-border">
            <span aria-hidden="true" className={cn('absolute inset-y-0 left-0 w-1', accent)} />
            <header className="flex min-w-0 items-center gap-3 border-b border-border py-3 pr-3 pl-4">
              <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tile)}><Icon size={17} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold" title={String(objective.name)}>{String(objective.name)}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={12} aria-hidden="true" />
                    Prazo {due ? <time dateTime={due}>{dateLabel(due, workspace.timezone)}</time> : '—'}
                  </span>
                  {remaining && <><span aria-hidden="true">·</span><span className={cn(status === 'late' && 'font-medium text-warning')}>{status === 'late' ? 'Atrasada ' + remaining : remaining}</span></>}
                  {status === 'done' && <><span aria-hidden="true">·</span><span className="font-medium text-success">{label}</span></>}
                </p>
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-xs font-medium tabular-nums">{completed} de {steps.length}</p>
                <p className="text-xs text-muted-foreground">marcos</p>
              </div>
              <ProgressRing value={completed} total={steps.length} className={ring} />
              {can('customer.write') && <ActionMenu row={row} objective={objective} open={open} />}
            </header>
            <div className="py-3 pr-3 pl-4">
              <CustomerAccountPlan row={row} open={open} objectiveId={String(objective.id)} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CustomerObjectiveActions({ row, objective, open }: {
  row: ApiRow; objective: ApiRow; open: OpenCustomerEditor;
}) {
  const { can } = useWorkspace();
  const steps = rows(row.milestones).filter((item) => item.objectiveId === objective.id);
  const completed = steps.filter((item) => item.completed).length;
  const percent = steps.length ? Math.round(completed / steps.length * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="hidden items-center gap-2 text-xs sm:flex">
        <span className="text-muted-foreground tabular-nums" title={completed + ' de ' + steps.length + ' marcos concluídos'}>{completed}/{steps.length}</span>
        <div role="progressbar" aria-label={'Progresso de ' + String(objective.name)}
          aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={completed}
          className="h-1.5 w-24 overflow-hidden rounded-full bg-layered-body">
          <div className={cn('h-full rounded-full transition-[width]', percent === 100 ? 'bg-success' : 'bg-primary')}
            style={{ width: percent + '%' }} />
        </div>
        <span className="font-semibold tabular-nums">{percent}%</span>
      </div>
      {can('customer.write') && (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label={'Opções de ' + String(objective.name)}>
              <EllipsisVertical size={16} aria-hidden="true" />
            </Button>
          </DropdownMenu.Trigger>
          <MenuContent title="Menu de opções" align="end" sideOffset={8}>
            <List.Action onSelect={() => open('milestones', 'Novo marco da ação', fieldsForMilestone(row), undefined, true, { objectiveId: objective.id })}>
              <Plus aria-hidden="true" /> Adicionar marco
            </List.Action>
            <List.Action onSelect={() => open('objectives', 'Editar ação', planFields, objective, true)}>
              <Pencil aria-hidden="true" /> Editar ação
            </List.Action>
          </MenuContent>
        </DropdownMenu.Root>
      )}
    </div>
  );
}
