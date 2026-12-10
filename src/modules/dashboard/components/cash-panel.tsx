'use client';
import { ChartCard } from '@/components/ui/layered-card';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import type { CashRow } from './cash-chart';
import { CashChart } from '../components/dashboard-charts';

export function CashPanel({
  params,
  projected = false,
  className = '',
  compact = false,
}: {
  params: object;
  projected?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const { workspace } = useWorkspace();
  const result = useScopedQuery<CashRow[]>('/dashboard/cashflow', params);
  const hasMovements = result.data?.some((row) =>
    [
      row.income,
      row.expense,
      ...(projected ? [row.projectedIncome, row.projectedExpense] : []),
    ].some((value) => Number(value) !== 0),
  );
  return (
    <ChartCard
      className={className}
      title={projected ? 'Realizado e projetado' : 'Receitas e despesas'}
      description={
        projected
          ? 'Valores liquidados e obrigações por vencimento'
          : 'Evolução dos valores liquidados no período'
      }
    >
      {result.isPending ? (
        <LoadingState rows={5} />
      ) : result.isError ? (
        <ErrorState error={result.error} retry={() => void result.refetch()} />
      ) : hasMovements ? (
        <CashChart
          rows={result.data}
          currency={workspace.currency}
          projected={projected}
          view="compare"
          bars={compact}
        />
      ) : (
        <EmptyState
          title="Sem movimentações no período"
          detail="Registre lançamentos ou selecione outras datas."
        />
      )}
    </ChartCard>
  );
}
