'use client';
import { List } from '@/components/ui/list';
import { useQueries } from '@tanstack/react-query';
import { ChartCard } from '@/components/ui/layered-card';
import { getScoped, scopedQueryKey } from '@/api';
import { money } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import { type Summary } from '../types/dashboard-screen.types';

export function WorkspaceComparison({ period }: { period: { startDate: string; endDate: string } }) {
  const { session } = useWorkspace();
  const results = useQueries({
    queries: session.workspaces.map((workspace) => ({
      queryKey: scopedQueryKey(
        session.account.id,
        workspace.id,
        session.user.id,
        '/dashboard/summary',
        period,
      ),
      queryFn: getScoped<Summary>('/dashboard/summary', workspace.id, period),
    })),
  });
  return (
    <ChartCard
      className="mb-5"
      title="Visão por empresa"
      description="Indicadores por workspace e moeda no período selecionado"
    >
      <div className="table-overflow min-w-0 overflow-x-auto">
        <List.Table>
          <thead>
            <tr>
              {['Empresa', 'Saldo', 'Receitas', 'Despesas', 'Resultado', 'Vendas confirmadas'].map(
                (label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ),
              )}
                    <th scope="col" className="w-12"><span className="sr-only">Menu de opções</span></th>
            </tr>
          </thead>
          <tbody>
            {results.map((result, index) => {
              const workspace = session.workspaces[index];
              const entry = result.data;
              const amounts = [
                ['Saldo', entry?.currentBalance],
                ['Receitas', entry?.incomeReceived],
                ['Despesas', entry?.expensePaid],
                ['Resultado', entry?.netCashflow],
                ['Vendas confirmadas', entry?.confirmedSales],
              ];
              return (
                <List.Item asChild key={workspace.id}>
                  <tr key={workspace.id}>
                    <td data-label="Empresa">
                      {workspace.tradeName || workspace.legalName}
                      <small>{workspace.currency}</small>
                    </td>
                    {result.isPending || result.isError ? (
                      <td colSpan={5} data-label="Situação">
                        {result.isPending ? 'Carregando…' : 'Indicadores indisponíveis'}
                      </td>
                    ) : (
                      amounts.map(([label, amount]) => (
                        <td key={label} data-label={label}>
                          {money(amount, workspace.currency)}
                        </td>
                      ))
                    )}
                    <td className="w-12 text-right" data-label="Menu de opções"><List.Actions id={workspace.id} /></td>
                  </tr>
                </List.Item>
              );
            })}
          </tbody>
        </List.Table>
      </div>
    </ChartCard>
  );
}
