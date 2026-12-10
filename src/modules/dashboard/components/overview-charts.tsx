'use client';

import { useId, useState, type ReactNode } from 'react';
import Decimal from 'decimal.js';
import { useQueries } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Radar,
  RadarChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Pie,
  PieChart,
  Sector,
  type PieSectorShapeProps,
} from 'recharts';
import { ChartCard } from '@/components/ui/layered-card';
import { ChartData } from '@/components/ui/chart-data';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { getScoped } from '@/api';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { dateLabel, money } from '@/utils';
import type { CashRow } from './cash-chart';

const palette = [
  'var(--chart-income)',
  'var(--chart-expense)',
  'var(--chart-transfer)',
  'var(--chart-category-a)',
  'var(--chart-adjustment)',
  'var(--chart-category-b)',
];
const tooltipStyle = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 12,
  fontSize: 12,
  color: 'var(--foreground)',
  boxShadow: 'var(--elevation-popover)',
};
type Account = { id: string; name: string; balance: string };

export function OverviewAccountCharts({
  params,
  accounts,
  accountsError,
  children,
}: {
  params: { startDate: string; endDate: string; accountId?: string };
  accounts?: Account[];
  accountsError?: unknown;
  children: (charts: { area: ReactNode; radar: ReactNode }) => ReactNode;
}) {
  const { workspace, session } = useWorkspace();
  const gradient = useId().replaceAll(':', '');
  const cash = useScopedQuery<CashRow[]>('/dashboard/cashflow', params);
  const results = useQueries({
    queries: (accounts ?? []).map((account) => {
      const scopedParams = { ...params, accountId: account.id };
      return {
        queryKey: ['scope', session.account.id, workspace.id, '/dashboard/cashflow', scopedParams],
        queryFn: getScoped<CashRow[]>('/dashboard/cashflow', workspace.id, scopedParams),
      };
    }),
  });
  const rows = (cash.data ?? []).map((row) => ({
    date: row.date,
    income: Number(row.income),
    expense: Number(row.expense),
  }));
  const hasCash = rows.some((row) => row.income !== 0 || row.expense !== 0);
  const radar = (accounts ?? []).map((account, index) => ({
    name: account.name.replace(/^\[DEMO\]\s*/, ''),
    fullName: account.name,
    income: Number(
      (results[index]?.data ?? []).reduce((sum, row) => sum.plus(row.income), new Decimal(0)),
    ),
    expense: Number(
      (results[index]?.data ?? []).reduce((sum, row) => sum.plus(row.expense), new Decimal(0)),
    ),
  }));
  const failed = results.find((result) => result.isError);
  const hasRadar = radar.some((row) => row.income !== 0 || row.expense !== 0);
  const compactMoney = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: workspace.currency,
      notation: 'compact',
      maximumFractionDigits: 0,
    }).format(value);
  const area = (
    <ChartCard
      className="overview-area"
      title="Receitas e despesas"
      description="Evolução das contas financeiras no período"
    >
      {cash.isPending ? (
        <LoadingState rows={6} />
      ) : cash.isError ? (
        <ErrorState error={cash.error} retry={() => void cash.refetch()} />
      ) : !hasCash ? (
        <EmptyState
          title="Sem movimentações no período"
          detail="Selecione outras datas ou registre um lançamento."
        />
      ) : (
        <div
          className="overview-chart-canvas relative min-h-[250px] w-full min-w-0 flex-1"
          role="group"
          aria-label="Gráfico de área com degradê das receitas e despesas das contas no período"
        >
          <ResponsiveContainer className="absolute inset-0" width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={rows}
              accessibilityLayer
              margin={{ top: 4, right: 8, bottom: 0, left: 0 }}
            >
              <defs>
                {[0, 1].map((index) => (
                  <linearGradient
                    key={index}
                    id={`${gradient}-${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={palette[index]} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={palette[index]} stopOpacity={0.04} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                minTickGap={30}
                tickFormatter={(value) => dateLabel(value).slice(0, 5)}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={62}
                tickFormatter={compactMoney}
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(value) => dateLabel(String(value))}
                formatter={(value, name) => [money(value, workspace.currency), name]}
                cursor={{
                  stroke: 'var(--muted-foreground)',
                  strokeDasharray: '3 4',
                }}
              />
              <Area
                dataKey="expense"
                name="Despesas"
                type="monotone"
                stroke={palette[1]}
                fill={`url(#${gradient}-1)`}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Area
                dataKey="income"
                name="Receitas"
                type="monotone"
                stroke={palette[0]}
                fill={`url(#${gradient}-0)`}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      {hasCash && (
        <>
          <SeriesLegend />
          <ChartData
            columns={['Data', 'Receitas', 'Despesas']}
            rows={rows.map((row) => [
              dateLabel(row.date),
              money(row.income, workspace.currency),
              money(row.expense, workspace.currency),
            ])}
          />
        </>
      )}
    </ChartCard>
  );
  const radarCard = (
    <ChartCard
      className="overview-radar"
      title="Movimentação por conta"
      description="Receitas e despesas distribuídas entre as contas"
      actions={<span>{accounts?.length ?? 0} contas</span>}
    >
      {accountsError ? (
        <ErrorState error={accountsError} />
      ) : accounts === undefined || results.some((result) => result.isPending) ? (
        <LoadingState rows={6} />
      ) : failed ? (
        <ErrorState error={failed.error} retry={() => void failed.refetch()} />
      ) : radar.length < 3 ? (
        <EmptyState
          title="Contas insuficientes para o radar"
          detail="Cadastre ao menos três contas ou remova o filtro por conta para comparar neste gráfico."
        />
      ) : !hasRadar ? (
        <EmptyState title="Sem movimentações no período" />
      ) : (
        <div
          className="overview-chart-canvas h-[250px] w-full min-w-0"
          role="group"
          aria-label="Radar comparando receitas e despesas de cada conta financeira"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <RadarChart
              data={radar}
              cy={radar.length === 3 ? '60%' : '50%'}
              outerRadius="88%"
              accessibilityLayer
              margin={{ top: 6, right: 40, bottom: 6, left: 40 }}
            >
              <PolarGrid stroke="var(--input)" strokeWidth={1.2} />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                tickFormatter={(name) =>
                  String(name).length > 12 ? String(name).slice(0, 11) + '…' : String(name)
                }
              />
              <PolarRadiusAxis axisLine={false} tick={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value, name) => [money(value, workspace.currency), name]}
              />
              <Radar
                dataKey="income"
                name="Receitas"
                stroke={palette[0]}
                fill={palette[0]}
                fillOpacity={0.12}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Radar
                dataKey="expense"
                name="Despesas"
                stroke={palette[1]}
                fill={palette[1]}
                fillOpacity={0.1}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
      {hasRadar && (
        <>
          <SeriesLegend />
          <ChartData
            columns={['Conta', 'Receitas', 'Despesas']}
            rows={radar.map((row) => [
              row.fullName,
              money(row.income, workspace.currency),
              money(row.expense, workspace.currency),
            ])}
          />
        </>
      )}
    </ChartCard>
  );
  return children({ area, radar: radarCard });
}

export function OverviewExpensePie({
  categories,
}: {
  categories: { categoryId?: string; name: string; expense: string }[];
}) {
  const { workspace } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(null);
  const sorted = categories
    .filter((item) => new Decimal(item.expense).gt(0))
    .toSorted((a, b) => new Decimal(b.expense).cmp(a.expense));
  const grouped =
    sorted.length > 6
      ? [
          ...sorted.slice(0, 5),
          {
            name: 'Outras',
            expense: sorted
              .slice(5)
              .reduce((sum, item) => sum.plus(item.expense), new Decimal(0))
              .toString(),
          },
        ]
      : sorted;
  const data = grouped.map((item, index) => ({
    name: item.name,
    key: item.categoryId ?? item.name,
    value: Number(item.expense),
    fill: selected && selected !== (item.categoryId ?? item.name) ? 'var(--muted)' : palette[index],
  }));
  const total = sorted.reduce((sum, item) => sum.plus(item.expense), new Decimal(0));
  const active = data.find((item) => item.key === selected);
  return (
    <>
      <div
        className="overview-pie-canvas h-[230px] w-full min-w-0"
        role="group"
        aria-label={`Pizza de despesas por categoria. Total: ${money(total.toString(), workspace.currency)}. Clique em uma fatia para destacar.`}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart accessibilityLayer>
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value) => money(value, workspace.currency)}
            />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              outerRadius="76%"
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
              label={({ x, y, cx, percent }) => (
                <text
                  x={x}
                  y={y}
                  textAnchor={Number(x) > Number(cx) ? 'start' : 'end'}
                  fill="var(--foreground)"
                  fontSize={12}
                >
                  {((percent ?? 0) * 100).toLocaleString('pt-BR', {
                    maximumFractionDigits: 1,
                  })}
                  %
                </text>
              )}
              onClick={(_, index) => {
                const key = data[index]?.key;
                if (key) setSelected((current) => (current === key ? null : key));
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-1 grid gap-1" aria-label="Categorias de despesas">
        {grouped.map((item, index) => (
          <li key={item.categoryId ?? item.name}>
            <button
              type="button"
              aria-pressed={selected === (item.categoryId ?? item.name)}
              onClick={() =>
                setSelected((current) =>
                  current === (item.categoryId ?? item.name)
                    ? null
                    : (item.categoryId ?? item.name),
                )
              }
              className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-surface-subtle"
            >
              <i
                className="mt-1 size-2 shrink-0 rounded-sm"
                style={{ background: palette[index] }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 break-words text-muted-foreground">{item.name}</span>
              <span className="shrink-0 tabular-nums">{money(item.expense, workspace.currency)}</span>
            </button>
          </li>
        ))}
      </ul>
      {sorted.length > 6 && (
        <ChartData
          columns={['Categoria', 'Despesas']}
          rows={sorted.map((item) => [item.name, money(item.expense, workspace.currency)])}
        />
      )}
      <div
        className="overview-pie-total flex flex-wrap items-center justify-between gap-2 border-b border-border py-3 text-xs [&>span]:text-muted-foreground [&>strong]:tabular-nums"
        aria-live="polite"
      >
        <span>{active?.name ?? 'Total de despesas'}</span>
        <strong>{money(active?.value ?? total.toString(), workspace.currency)}</strong>
      </div>
    </>
  );
}

export function OverviewUserRadar({
  params,
}: {
  params: { startDate: string; endDate: string; accountId?: string };
}) {
  const { workspace } = useWorkspace();
  const result = useScopedQuery<
    {
      userId: string | null;
      name: string;
      income: string;
      expense: string;
      count: number;
    }[]
  >('/dashboard/users', params);
  const rows = (result.data ?? []).map((item) => ({
    ...item,
    fullName: item.name,
    name: item.userId ? item.name.replace(/^\[DEMO\]\s*/, '') : 'Sem autoria',
    income: Number(item.income),
    expense: Number(item.expense),
  }));
  const users = rows.filter((item) => item.userId !== null).length;
  const hasMovements = rows.some((item) => item.count > 0);
  const unattributed = rows.some((item) => item.userId === null && item.count > 0);
  return (
    <ChartCard
      className="overview-user-radar"
      title="Movimentação por usuário"
      description="Receitas e despesas por responsável"
      actions={<span>{users} usuários</span>}
    >
      {result.isPending ? (
        <LoadingState rows={5} />
      ) : result.isError ? (
        <ErrorState error={result.error} retry={() => void result.refetch()} />
      ) : !hasMovements ? (
        <EmptyState title="Sem movimentações no período" />
      ) : rows.length < 3 ? (
        <EmptyState
          title="Usuários insuficientes para o radar"
          detail="A comparação em radar precisa de pelo menos três responsáveis."
        />
      ) : (
        <div
          className="overview-chart-canvas h-[250px] w-full min-w-0"
          role="group"
          aria-label="Radar com pontos de receitas e despesas por usuário"
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <RadarChart
              data={rows}
              outerRadius="80%"
              accessibilityLayer
              margin={{ top: 12, right: 40, bottom: 12, left: 40 }}
            >
              <PolarGrid stroke="var(--input)" strokeWidth={1.2} />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                tickFormatter={(name) =>
                  String(name).length > 12 ? String(name).slice(0, 11) + '…' : String(name)
                }
              />
              <PolarRadiusAxis axisLine={false} tick={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(value) =>
                  rows.find((row) => row.name === value)?.fullName ?? String(value)
                }
                formatter={(value, name) => [money(value, workspace.currency), name]}
              />
              <Radar
                dataKey="income"
                name="Receitas"
                stroke={palette[0]}
                fill={palette[0]}
                fillOpacity={0.1}
                strokeWidth={2.5}
                dot={{ r: 4, fill: palette[0], fillOpacity: 1 }}
                isAnimationActive={false}
              />
              <Radar
                dataKey="expense"
                name="Despesas"
                stroke={palette[1]}
                fill={palette[1]}
                fillOpacity={0.1}
                strokeWidth={2.5}
                dot={{ r: 4, fill: palette[1], fillOpacity: 1 }}
                isAnimationActive={false}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
      {hasMovements && (
        <>
          <SeriesLegend />
          <ChartData
            columns={['Responsável', 'Receitas', 'Despesas']}
            rows={rows.map((row) => [
              row.fullName,
              money(row.income, workspace.currency),
              money(row.expense, workspace.currency),
            ])}
          />
        </>
      )}
      {unattributed && (
        <p className="overview-chart-note mt-3 text-xs text-muted-foreground">
          “Sem autoria” reúne lançamentos sem usuário registrado na auditoria.
        </p>
      )}
    </ChartCard>
  );
}

const transactionKinds = [
  { type: 'INCOME', name: 'Receitas', fill: 'var(--chart-1)' },
  { type: 'EXPENSE', name: 'Despesas', fill: 'var(--chart-expense)' },
  { type: 'TRANSFER', name: 'Transferências', fill: 'var(--chart-3)' },
  { type: 'ADJUSTMENT', name: 'Ajustes', fill: 'var(--chart-adjustment)' },
];

export function OverviewTransactionTypes({
  params,
}: {
  params: { startDate: string; endDate: string; accountId?: string };
}) {
  const result = useScopedQuery<{ type: string; count: number }[]>(
    '/dashboard/transaction-types',
    params,
  );
  const [selected, setSelected] = useState<string | null>(null);
  const data = transactionKinds.map((kind) => ({
    ...kind,
    count: Number(result.data?.find((row) => row.type === kind.type)?.count ?? 0),
  }));
  const sectors = data.filter((row) => row.count > 0);
  const total = data.reduce((sum, row) => sum + row.count, 0);
  const focused = selected ?? sectors.toSorted((a, b) => b.count - a.count)[0]?.type;
  function renderSector(props: PieSectorShapeProps) {
    const active = sectors[props.index]?.type === focused;
    return (
      <Sector
        {...props}
        outerRadius={props.outerRadius}
        style={{ opacity: selected && !active ? 0.45 : 1, cursor: 'pointer' }}
      />
    );
  }
  return (
    <ChartCard
      className="overview-transaction-types"
      title="Tipos de transações"
      description="Quantidade de lançamentos por tipo no período"
    >
      {result.isPending ? (
        <LoadingState rows={6} />
      ) : result.isError ? (
        <ErrorState error={result.error} retry={() => void result.refetch()} />
      ) : total === 0 ? (
        <EmptyState title="Sem transações no período" />
      ) : (
        <div className="transaction-types-layout grid min-w-0 flex-1 grid-cols-1 items-center gap-4 @min-[500px]/dashboard:grid-cols-[minmax(0,1.25fr)_minmax(145px,1fr)]">
          <div
            className="transaction-types-chart relative min-h-[240px] min-w-0 self-stretch"
            role="group"
            aria-label={`Distribuição por tipo de ${total} transações. Inclui todos os status.`}
          >
            <ResponsiveContainer
              className="absolute inset-0"
              width="100%"
              height="100%"
              minWidth={0}
            >
              <PieChart accessibilityLayer>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    `${Number(value).toLocaleString('pt-BR')} transações`,
                    'Quantidade',
                  ]}
                />
                <Pie
                  data={sectors}
                  dataKey="count"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="85%"
                  startAngle={90}
                  endAngle={-270}
                  stroke="var(--card)"
                  strokeWidth={2}
                  isAnimationActive={false}
                  shape={renderSector}
                  labelLine={false}
                  onClick={(_, index) => {
                    const type = sectors[index]?.type;
                    if (type) setSelected((current) => (current === type ? null : type));
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="transaction-types-total pointer-events-none absolute inset-[32%_20%] flex flex-col items-center justify-center gap-1 [&_strong]:text-3xl [&_strong]:font-semibold [&_strong]:tracking-[-.035em] [&_strong]:tabular-nums [&_span]:text-xs [&_span]:text-muted-foreground">
              <strong>{total.toLocaleString('pt-BR')}</strong>
              <span>transações</span>
            </div>
          </div>
          <ul className="transaction-types-legend grid min-w-0 gap-1">
            {data.map((item) => (
              <li
                key={item.type}
                className={
                  focused === item.type ? 'is-highlighted rounded-lg bg-surface-subtle' : undefined
                }
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-ring"
                  aria-pressed={selected === item.type}
                  onClick={() =>
                    setSelected((current) => (current === item.type ? null : item.type))
                  }
                >
                  <i
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: item.fill }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-muted-foreground">{item.name}</span>
                  <strong className="text-sm tabular-nums">
                    {item.count.toLocaleString('pt-BR')}
                  </strong>
                  <span className="text-muted-foreground tabular-nums">
                    {(total ? (item.count / total) * 100 : 0).toLocaleString('pt-BR', {
                      maximumFractionDigits: 1,
                    })}
                    %
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  );
}

function SeriesLegend() {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-2">
        <i className="size-2 rounded-sm bg-chart-income" />
        Receitas
      </span>
      <span className="inline-flex items-center gap-2">
        <i className="size-2 rounded-sm bg-chart-expense" />
        Despesas
      </span>
    </div>
  );
}
