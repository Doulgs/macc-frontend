'use client';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { ChartCard } from '@/components/ui/layered-card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { type ApiRow } from '@/api';
import { money } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import { valueObject } from '../utils/value-object';
import { rows } from '../utils/rows';
import { decimalRatio } from '../utils/decimal-ratio';

export function BudgetBreakdown({ row }: { row: ApiRow }) {
  const { workspace } = useWorkspace();
  const totals = valueObject(row.totals);
  return (
    <ChartCard title="Execução por categoria">
      <dl className="detail-grid my-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3 [&>div]:rounded-xl [&>div]:bg-surface-subtle [&>div]:p-4 [&_dt]:text-xs [&_dt]:text-muted-foreground [&_dd]:mt-2 [&_dd]:text-sm [&_dd]:font-semibold [&_dd]:tabular-nums [&_dd]:break-words">
        {[
          ['Planejado', totals.planned ?? totals.limitAmount ?? row.totalLimit],
          ['Realizado', totals.actual ?? totals.actualAmount ?? row.totalRealized],
          ['Disponível', totals.available ?? totals.availableAmount ?? row.totalRemaining],
        ].map(([label, amount]) => (
          <div key={String(label)}>
            <dt>{String(label)}</dt>
            <dd>{money(amount, workspace.currency)}</dd>
          </div>
        ))}
      </dl>
      {rows(row.lines).length ? (
        <div className="list-stack grid gap-4">
          {rows(row.lines).map((line) => {
            const limit = line.limitAmount ?? line.planned;
            const actual = line.actualAmount ?? line.actual ?? line.realizedAmount;
            const percent = decimalRatio(actual, limit);
            const alert = Number(line.alertPercentage ?? 80);
            const state = percent > 100 ? 'danger' : percent >= alert ? 'warning' : 'normal';
            const params = new URLSearchParams({
              categoryId: String(line.categoryId ?? ''),
              startDate: String(row.periodStart ?? ''),
              endDate: String(row.periodEnd ?? ''),
              status: 'CONFIRMED',
            });
            return (
              <article key={line.id} className="budget-line min-w-0 border-t border-border pt-4">
                <div className="panel-title mb-4 flex flex-wrap items-start justify-between gap-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted-foreground">
                  <div>
                    <h3>{String(line.categoryName ?? line.name ?? 'Categoria')}</h3>
                    <p>
                      {money(actual, workspace.currency)} de {money(limit, workspace.currency)}
                    </p>
                  </div>
                  <span
                    className={
                      'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ' +
                      (state === 'danger'
                        ? 'bg-danger-surface text-danger'
                        : state === 'warning'
                          ? 'bg-warning-surface text-warning'
                          : 'bg-success-surface text-success')
                    }
                  >
                    {state === 'danger'
                      ? 'Acima do limite'
                      : state === 'warning'
                        ? 'Em alerta'
                        : 'Dentro do limite'}
                  </span>
                </div>
                <div
                  className="progress-track h-2 overflow-hidden rounded-full bg-muted [&_span]:block [&_span]:h-full [&_span]:bg-primary [&[data-state=warning]_span]:bg-warning [&[data-state=danger]_span]:bg-danger"
                  data-state={state}
                  role="progressbar"
                  aria-label="Percentual realizado"
                  aria-valuenow={Math.min(100, percent)}
                  aria-valuetext={percent.toFixed(1) + '%'}
                >
                  <span style={{ width: Math.min(100, percent) + '%' }} />
                </div>
                <Button asChild variant="ghost" size="small">
                  <Link href={'/financeiro/transacoes?' + params.toString()}>
                    Ver lançamentos <ArrowUpRight size={14} />
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Nenhuma categoria neste orçamento" />
      )}
    </ChartCard>
  );
}
