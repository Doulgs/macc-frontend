'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  CircleDollarSign,
  Wallet,
  Plus,
} from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { ChartCard, MetricCard } from '@/components/ui/layered-card';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { dateLabel, money } from '@/utils';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { EntityTable } from '@/modules/records';
import { resources } from '@/modules/records';
import { PeriodFilters, resolvePeriod } from '../components/period-picker';
import { type Summary, type Category, type Alerts } from '../types/dashboard-screen.types';
import {
  metrics,
  OverviewAccountCharts,
  OverviewTransactionTypes,
  OverviewExpensePie,
  OverviewUserRadar,
} from '../components/dashboard-charts';
import { delta } from '../utils/delta';
import { CashAccounts } from '../components/cash-accounts';
import { CompanyComparison } from '../components/company-comparison';
import { CashPanel } from '../components/cash-panel';

export function DashboardScreen({
  query,
  cashflow = false,
}: {
  query: Record<string, unknown>;
  cashflow?: boolean;
}) {
  const { company, can, feature, session } = useWorkspace();
  const [comparison, setComparison] = useState(false);
  const period = resolvePeriod(query, company.timezone);
  const accountId =
    typeof query.accountId === 'string' && /^[a-f0-9-]{36}$/i.test(query.accountId)
      ? query.accountId
      : undefined;
  const params = { ...period, ...(accountId ? { accountId } : {}) };
  const financial = can('financial.read') && feature('FINANCIAL_CORE');
  const commercial = can('sales.read') && feature('SALES');
  const allowed = can('dashboard.read') && (cashflow ? financial : financial || commercial);
  const summary = useScopedQuery<Summary>('/dashboard/summary', params, {
    enabled: allowed && !cashflow,
  });
  const categories = useScopedQuery<Category[]>('/dashboard/categories', params, {
    enabled: financial && !cashflow,
  });
  const alerts = useScopedQuery<Alerts>('/dashboard/alerts', params, {
    enabled: financial && !cashflow,
  });
  const recentSales = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(
    '/sales',
    { page: 0, size: 5, ...period },
    { enabled: commercial && !financial && !cashflow },
  );

  const data = summary.data;
  const salesList = recentSales.data ? normalizePage(recentSales.data).items : [];
  const expenseCategories = (categories.data ?? [])
    .filter((category) => Number(category.expense) > 0)
    .sort((a, b) => Number(b.expense) - Number(a.expense));
  function renderMetric({ key, label, Icon, formula }: (typeof metrics)[number]) {
    const change = data ? delta(data[key], data.previous?.[key]) : null;
    const TrendIcon = change !== null && change < 0 ? TrendingDown : TrendingUp;
    const favorable = change !== null && (key === 'expensePaid' ? change < 0 : change > 0);
    return (
      <MetricCard
        key={key}
        title={<span title={formula}>{label}</span>}
        icon={<Icon size={16} />}
        featured={key === 'incomeReceived'}
      >
        {summary.isPending ? (
          <LoadingState rows={2} />
        ) : summary.isError ? (
          <ErrorState error={summary.error} retry={() => void summary.refetch()} />
        ) : (
          <>
            <div className="metric-value-row flex min-w-0 items-center gap-2 [&>strong]:text-[clamp(1.625rem,2cqi,1.875rem)] [&>strong]:leading-tight [&>strong]:font-semibold [&>strong]:tracking-[-.035em] [&>strong]:tabular-nums [&>strong]:break-words">
              <strong className="text-[clamp(1.625rem,2cqi,1.875rem)] leading-tight font-semibold tracking-[-.035em] tabular-nums break-words">
                {money(data?.[key], company.currency)}
              </strong>
            </div>
            <small
              className={
                'metric-comparison flex items-start gap-1 text-xs leading-5 [&_svg]:mt-1 [&_svg]:shrink-0 ' +
                (change === null || change === 0
                  ? 'text-muted-foreground'
                  : favorable
                    ? 'text-success'
                    : 'text-warning')
              }
            >
              {change !== null && change !== 0 && <TrendIcon size={13} aria-hidden="true" />}
              {change === null
                ? 'No período selecionado'
                : (change > 0 ? '+' : '') +
                  change.toLocaleString('pt-BR') +
                  '% vs. período anterior'}
            </small>
          </>
        )}
      </MetricCard>
    );
  }
  return (
    <>
      <PageHeading
        eyebrow={cashflow ? 'Financeiro' : 'Visão geral'}
        title={cashflow ? 'Fluxo de caixa' : `Olá, ${session.user.fullName.trim().split(/\s+/)[0]}`}
        subtitle={
          cashflow
            ? 'Compare o que já entrou ou saiu com os próximos vencimentos.'
            : (company.tradeName || company.legalName) +
              ' · ' +
              dateLabel(period.startDate) +
              ' a ' +
              dateLabel(period.endDate)
        }
        actions={
          <>
            {allowed && (
              <PeriodFilters
                initial={period}
                timezone={company.timezone}
                extra={financial ? { name: 'accountId', value: accountId ?? '' } : undefined}
              >
                {financial
                  ? (value, onChange) => <CashAccounts chosen={value} onChange={onChange} />
                  : undefined}
              </PeriodFilters>
            )}
            {!cashflow && session.companies.length > 1 && (
              <Button
                variant="ghost"
                onClick={() => setComparison(!comparison)}
                aria-expanded={comparison}
              >
                Comparar empresas
              </Button>
            )}
            {!cashflow && financial && can('financial.write') && (
              <Button asChild variant="outline">
                <Link href="/financeiro/transacoes?novo=EXPENSE">
                  <ArrowDownRight size={17} /> Nova despesa
                </Link>
              </Button>
            )}
            {!cashflow && commercial && can('sales.write') && (
              <Button asChild>
                <Link href="/vendas?novo=1">
                  <Plus size={17} /> Nova venda
                </Link>
              </Button>
            )}
          </>
        }
      />
      {!allowed ? (
        <section className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card">
          <EmptyState
            title="Acesso restrito"
            detail="Seu workspace não tem acesso ao painel financeiro."
          />
        </section>
      ) : (
        <>
          {!cashflow && comparison && <CompanyComparison period={period} />}
          {!cashflow && !financial && (
            <MetricCard
              className="mb-5"
              title="Vendas confirmadas"
              icon={<CircleDollarSign size={16} />}
            >
              {summary.isPending ? (
                <LoadingState rows={2} />
              ) : summary.isError ? (
                <ErrorState error={summary.error} retry={() => void summary.refetch()} />
              ) : (
                <p className="commercial-value text-3xl leading-tight font-semibold tracking-[-.035em] tabular-nums">
                  {money(summary.data.confirmedSales, company.currency)}
                </p>
              )}
            </MetricCard>
          )}
          <div className="dashboard-container @container/dashboard">
            {cashflow ? (
              <CashPanel params={params} projected />
            ) : (
              <div
                className={
                  financial
                    ? 'dashboard-bento grid min-w-0 grid-cols-1 gap-5'
                    : 'list-stack grid gap-4'
                }
              >
                {financial && (
                  <>
                    <div className="overview-kpis grid min-w-0 grid-cols-1 items-stretch gap-4 @min-[480px]/dashboard:grid-cols-2 @min-[800px]/dashboard:grid-cols-3 @min-[1160px]/dashboard:grid-cols-5">
                      <MetricCard
                        title={<Link href="/financeiro/contas">Saldo disponível</Link>}
                        icon={<Wallet size={16} />}
                      >
                        {summary.isPending ? (
                          <LoadingState rows={2} />
                        ) : summary.isError ? (
                          <ErrorState error={summary.error} retry={() => void summary.refetch()} />
                        ) : (
                          <>
                            <strong className="text-[clamp(1.625rem,2cqi,1.875rem)] leading-tight font-semibold tracking-[-.035em] tabular-nums break-words">
                              {money(data?.currentBalance, company.currency)}
                            </strong>
                            <small className="text-xs leading-5 text-muted-foreground">
                              Saldo consolidado · {company.currency}
                            </small>
                          </>
                        )}
                      </MetricCard>
                      {metrics.map(renderMetric)}
                      {(
                        [
                          [
                            'openReceivables',
                            'A receber',
                            '/financeiro/a-receber',
                            ArrowDownLeft,
                            alerts.data?.overdueReceivables,
                          ],
                          [
                            'openPayables',
                            'A pagar',
                            '/financeiro/a-pagar',
                            ArrowUpRight,
                            alerts.data?.overduePayables,
                          ],
                        ] as const
                      ).map(([key, label, href, Icon, overdue]) => (
                        <MetricCard
                          key={key}
                          title={<Link href={href}>{label}</Link>}
                          icon={<Icon size={16} />}
                        >
                          {summary.isPending || alerts.isPending ? (
                            <LoadingState rows={2} />
                          ) : summary.isError || alerts.isError ? (
                            <ErrorState error={summary.error ?? alerts.error} />
                          ) : (
                            <>
                              <strong className="text-[clamp(1.625rem,2cqi,1.875rem)] leading-tight font-semibold tracking-[-.035em] tabular-nums break-words">
                                {money(data?.[key], company.currency)}
                              </strong>
                              <small className="text-xs leading-5 text-muted-foreground">
                                {overdue
                                  ? `${overdue} ${overdue === 1 ? 'conta vencida' : 'contas vencidas'}`
                                  : 'Nenhuma conta vencida'}
                              </small>
                            </>
                          )}
                        </MetricCard>
                      ))}
                    </div>
                    <OverviewAccountCharts
                      params={params}
                      accounts={data?.balances}
                      accountsError={summary.error}
                    >
                      {({ area, radar }) => (
                        <>
                          <div className="overview-chart-row grid min-w-0 grid-cols-1 items-stretch gap-5 @min-[880px]/dashboard:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
                            {area}
                            <OverviewTransactionTypes params={params} />
                          </div>
                          <div className="overview-bottom-row grid min-w-0 grid-cols-1 items-stretch gap-5 @min-[680px]/dashboard:grid-cols-2 @min-[1160px]/dashboard:grid-cols-3">
                            <ChartCard
                              className="overview-expenses"
                              title="Despesas por categoria"
                              description="Participação no total de despesas liquidadas"
                            >
                              {categories.isPending ? (
                                <LoadingState rows={5} />
                              ) : categories.isError ? (
                                <ErrorState
                                  error={categories.error}
                                  retry={() => void categories.refetch()}
                                />
                              ) : !expenseCategories.length ? (
                                <EmptyState title="Sem despesas classificadas" />
                              ) : (
                                <OverviewExpensePie categories={expenseCategories} />
                              )}
                            </ChartCard>
                            {radar}
                            <OverviewUserRadar params={params} />
                          </div>
                        </>
                      )}
                    </OverviewAccountCharts>
                  </>
                )}
                {commercial && !financial && (
                  <section className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card dashboard-sales min-w-0">
                    <div className="panel-title mb-4 flex flex-wrap items-start justify-between gap-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted-foreground">
                      <h2>Últimas vendas</h2>
                      <Button asChild size="small" variant="ghost">
                        <Link href="/vendas">Ver vendas</Link>
                      </Button>
                    </div>
                    {recentSales.isPending ? (
                      <LoadingState rows={3} />
                    ) : recentSales.isError ? (
                      <ErrorState
                        error={recentSales.error}
                        retry={() => void recentSales.refetch()}
                      />
                    ) : salesList.length ? (
                      <EntityTable
                        rows={salesList}
                        columns={resources.sales.columns}
                        detailRoute="/vendas"
                      />
                    ) : (
                      <EmptyState title="Sem vendas neste período" />
                    )}
                  </section>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
