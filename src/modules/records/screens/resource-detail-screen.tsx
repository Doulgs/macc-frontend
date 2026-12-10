'use client';

import { isDomainId } from "@/utils/domain-id";
import { ModalPresence } from '@/components/ui/dialog';
import { List } from '@/components/ui/list';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, RotateCcw, ArrowLeft } from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { type ApiRow } from '@/api';
import { dateLabel, money } from '@/utils';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { StatusBadge } from '../components/entity-table';
import { ResourceForm } from '../components/resource-form';
import { RecordActions } from '../components/record-actions';
import { labels, resources } from '../constants/resource-definitions.constants';
import { rowName } from '../utils/row-name';
import { rowValue } from '../utils/row-value';
import { type ColumnSpec } from '../types/resource-definitions.types';

import { type Editor } from '../types/resource-detail-screen.types';
import { DetailTable } from '../components/detail-table';
import {
  saleItemColumns,
  installmentColumns,
  movementColumns,
  paymentColumns,
} from '../constants/resource-detail-screen.constants';
import { BudgetBreakdown } from '../components/budget-breakdown';

export function ResourceDetailScreen({ resource, id }: { resource: string; id: string }) {
  const spec = resources[resource];
  const { can, workspace, feature } = useWorkspace();
  const [editor, setEditor] = useState<Editor>();
  const valid = isDomainId(id);
  const requiredFeature =
    spec.feature ?? (resource === 'budgets' ? 'BUDGETS' : 'FINANCIAL_CORE');
  const permitted = can(spec.read) && feature(requiredFeature);
  const query = useScopedQuery<ApiRow>(spec.path + '/' + id, undefined, {
    enabled: valid && permitted,
  });
  if (!valid || !permitted)
    return <EmptyState title={valid ? 'Acesso restrito' : 'Registro não encontrado'} />;
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState error={query.error} retry={() => void query.refetch()} />;
  const row = query.data;
  const detailFields = spec.columns.filter((column) => column.type !== 'status');
  const saleTotals = [
    { key: 'subtotal', label: 'Subtotal', type: 'money' },
    { key: 'discountTotal', label: 'Descontos', type: 'money' },
    { key: 'taxTotal', label: 'Impostos informativos', type: 'money' },
    {
      key: 'received',
      label: 'Recebido',
      type: 'money',
      aliases: ['receivedAmount', 'paidAmount'],
    },
    {
      key: 'outstanding',
      label: 'Em aberto',
      type: 'money',
      aliases: ['outstandingAmount', 'openAmount'],
    },
  ] satisfies ColumnSpec[];
  const customerFields = [
    { key: 'documentNumber', label: 'CPF/CNPJ' },
    { key: 'address', label: 'Endereço' },
  ] satisfies ColumnSpec[];
  const accountFields = [
    { key: 'institution', label: 'Instituição' },
    { key: 'openingDate', label: 'Abertura', type: 'date' },
  ] satisfies ColumnSpec[];
  const recordFields: ColumnSpec[] =
    resource === 'sales'
      ? [...detailFields, ...saleTotals]
      : resource === 'customers'
        ? [...detailFields, ...customerFields]
        : resource === 'accounts'
          ? [...detailFields, ...accountFields]
          : detailFields;
  return (
    <>
      <Button variant="ghost" size="small" asChild>
        <Link href={spec.detailRoute ?? '/dashboard'}>
          <ArrowLeft size={16} /> {spec.title}
        </Link>
      </Button>
      <PageHeading
        eyebrow={spec.group}
        title={rowName(row)}
        actions={<RecordActions spec={spec} row={row} open={setEditor} isDetail />}
      />
      <div className="list-stack grid gap-4">
        <section className="panel min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-card">
          <div className="panel-title mb-4 flex flex-wrap items-start justify-between gap-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted-foreground">
            <h2>Resumo</h2>
            {row.status !== undefined && <StatusBadge value={row.status} />}
          </div>
          <dl className="detail-grid my-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3 [&>div]:rounded-xl [&>div]:bg-surface-subtle [&>div]:p-4 [&_dt]:text-xs [&_dt]:text-muted-foreground [&_dd]:mt-2 [&_dd]:text-sm [&_dd]:font-semibold [&_dd]:tabular-nums [&_dd]:break-words">
            {recordFields.map((field) => {
              const value = rowValue(row, field.key, field.aliases);
              return (
                <div key={field.key}>
                  <dt>{field.label}</dt>
                  <dd>
                    {field.type === 'money'
                      ? money(value, workspace.currency)
                      : field.type === 'date'
                        ? dateLabel(value, workspace.timezone)
                        : String(labels[String(value)] ?? value ?? '—')}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
        {resource === 'sales' && (
          <>
            <DetailTable title="Itens da venda" data={row.items} columns={saleItemColumns} />
            <DetailTable
              title="Parcelas e recebíveis"
              data={row.installments ?? row.receivables}
              columns={installmentColumns}
              actions={(item) => (
                <List.Action asChild>
                  <Link href={'/financeiro/a-receber/' + String(item.receivableId ?? item.id)}>
                    <ArrowUpRight aria-hidden="true" /> Abrir recebível
                  </Link>
                </List.Action>
              )}
            />
          </>
        )}
        {resource === 'budgets' && (
          <>
            <BudgetBreakdown row={row} />
            {Array.isArray(row.approvals) && (
              <DetailTable
                title="Histórico de aprovação"
                data={row.approvals}
                columns={[
                  { key: 'decidedAt', label: 'Data', type: 'date' },
                  { key: 'actorName', label: 'Responsável' },
                  {
                    key: 'decision',
                    label: 'Decisão',
                    type: 'status',
                    aliases: ['action'],
                  },
                  { key: 'comment', label: 'Comentário' },
                ]}
              />
            )}
          </>
        )}
        {['transactions', 'accounts'].includes(resource) && (
          <DetailTable
            title="Movimentos financeiros"
            data={row.movements}
            columns={movementColumns}
          />
        )}
        {['payables', 'receivables'].includes(resource) && (
          <DetailTable
            title="Histórico de baixas"
            data={row.payments}
            columns={paymentColumns}
            actions={
              can('transactions.reverse')
                ? (payment) =>
                    payment.reversedAt || payment.status === 'REVERSED' ? null : (
                      <List.Action
                        className="text-danger"
                        onSelect={() =>
                          setEditor({
                            path: '/payments/' + payment.id + '/reverse',
                            fields: [
                              {
                                key: 'reason',
                                label: 'Motivo',
                                type: 'textarea',
                              },
                            ],
                            title: 'Estornar baixa',
                            description:
                              'O valor voltará a ficar em aberto e a movimentação será registrada no histórico.',
                            destructive: true,
                            submitLabel: 'Estornar baixa',
                          })
                        }
                      >
                        <RotateCcw aria-hidden="true" /> Estornar
                      </List.Action>
                    )
                : undefined
            }
          />
        )}
        {resource === 'customers' && (
          <>
            <DetailTable
              title="Histórico de vendas"
              data={row.sales}
              columns={resources.sales.columns.filter((column) => column.type !== 'link')}
              actions={(sale) => (
                <List.Action asChild>
                  <Link href={'/vendas/' + sale.id}><ArrowUpRight aria-hidden="true" /> Ver venda</Link>
                </List.Action>
              )}
            />
            <DetailTable title="Recebíveis" data={row.receivables} columns={installmentColumns} />
          </>
        )}
        {Array.isArray(row.audit) && (
          <DetailTable
            title="Histórico de alterações"
            data={row.audit}
            columns={[
              { key: 'createdAt', label: 'Data', type: 'date' },
              { key: 'action', label: 'Ação' },
            ]}
          />
        )}
      </div>
      <ModalPresence>
        {editor && (
          <ResourceForm {...editor} key={editor.path} onClose={() => setEditor(undefined)} />
        )}
      </ModalPresence>
    </>
  );
}
