'use client';

import { Tabs } from 'radix-ui';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ModalPresence } from '@/components/ui/dialog';
import { ResourceForm } from './resource-form';
import type { ResourceFormProps } from '../types/resource-form.types';
import { Contact, FileText, History, IdCard, LayoutDashboard, NotebookPen, Paperclip, Plus } from 'lucide-react';
import type { ApiRow } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { currentMonth } from '@/utils';
import { installmentColumns } from '../constants/resource-detail-screen.constants';
import {
  customerCommercialFields, customerContactFields,
  customerFinancialFields, customerRegistrationFields, customerPersonTypes,
  registrationEditorFields, contactEditorFields, commercialEditorFields,
  financialEditorFields, contactPersonFields, planFields, interactionFields, attachmentFields, tagFields,
} from '../constants/customer-profile.constants';
import type { ColumnSpec, FieldSpec } from '../types/resource-definitions.types';
import { rows } from '../utils/rows';
import { CustomerAccountPlan, CustomerActions, CustomerActionsSummary, CustomerHealth, CustomerMrr, CustomerMrrHistory, healthFields, opportunityFields, revenueFields, type OpenCustomerEditor } from './customer-account-overview';
import { useDashboardLayout } from '../hooks/use-dashboard-layout';
import { CustomerHistory } from './customer-history';
import { AddressList, ProfileCollection, ProfileFields } from './customer-profile-fields';
import {
  CustomerDelinquency, CustomerMrrVariation, CustomerObjectivesProgress, CustomerQuickActions, CustomerUpcomingDeadlines,
} from './customer-insight-cards';
import { CustomerOverviewGrid, type CustomerOverviewCard } from './customer-overview-grid';
import { EntityTable } from './entity-table';

const tabs = [
  ['overview', 'Visão geral', LayoutDashboard],
  ['registration', 'Informações', Contact],
  ['notes', 'Anotações', NotebookPen],
  ['history', 'Histórico', History],
] as const;

const saleColumns: ColumnSpec[] = [
  { key: 'saleNumber', label: 'Venda', type: 'link' },
  { key: 'saleDate', label: 'Data', type: 'date' },
  { key: 'total', label: 'Total', type: 'money' },
  { key: 'status', label: 'Situação', type: 'status' },
];

export function CustomerProfile({ row, tab, onTabChange, personalizing, onPersonalizingEnd }: {
  row: ApiRow;
  tab: string;
  onTabChange: (value: string) => void;
  personalizing: boolean;
  onPersonalizingEnd: () => void;
}) {
  const { workspace, session, can, feature } = useWorkspace();
  const sales = can('sales.read') ? rows(row.sales) : [];
  const financialAccess = can('financial.read') && feature('FINANCIAL_CORE');
  const [editor, setEditor] = useState<Omit<ResourceFormProps, 'onClose'> & { key: number }>();
  // Never reset, so a form still animating out never shares a key with the next one.
  const [openings, setOpenings] = useState(0);
  const [panelContainer, setPanelContainer] = useState<HTMLElement | null>(null);
  const editable = can('customer.write');
  // One layout per user and workspace, shared by every customer.
  const overviewLayout = useDashboardLayout('customer-overview');
  const personType = customerPersonTypes.find(({ value }) => value === row.personType)?.label;
  const financial: ApiRow = row.financial && typeof row.financial === 'object'
    ? { id: row.id, ...row.financial }
    : { id: row.id };

  const open: OpenCustomerEditor = (section, title, fields, item, collection = false, defaults) => {
    setOpenings(openings + 1);
    setEditor({
      key: openings + 1,
      title, fields, row: item, defaults,
      path: '/customers/' + row.id + '/profile/' + section + (collection && item ? '/' + item.id : ''),
      method: collection && !item ? 'post' : 'patch',
    });
  };

  function editProfile(title: string, fields: FieldSpec[]) {
    return editable ? () => open('profile', title, fields, row) : undefined;
  }

  const registerMrr = editable && financialAccess && can('financial.write') && (
    <Button size="small" variant="outline" onClick={() => open('mrr', 'Registrar MRR', revenueFields, undefined, true,
      { periodStart: currentMonth(workspace.timezone).startDate })}>Registrar MRR</Button>
  );

  const add = (section: string, title: string, fields: FieldSpec[]) => editable && (
    <Button size="small" variant="outline" onClick={() => open(section, 'Adicionar · ' + title, fields, undefined, true)}>Adicionar</Button>
  );
  const edit = (onEdit: (() => void) | undefined) => onEdit && (
    <Button size="small" variant="outline" onClick={onEdit}>Editar</Button>
  );
  const table = (data: unknown, columns: ColumnSpec[], detailRoute?: string) => rows(data).length
    ? <EntityTable rows={rows(data)} columns={columns} detailRoute={detailRoute} />
    : <p className="text-sm text-muted-foreground">Sem registros.</p>;
  const interactionColumns: ColumnSpec[] = [{ key: 'occurredAt', label: 'Data do contato', type: 'date' },
    { key: 'channel', label: 'Canal' }, { key: 'description', label: 'Descrição' }];

  // Former tabs: available in the personalization drawer and hidden until the user adds them.
  const optionalCards: (CustomerOverviewCard | false)[] = [
    { id: 'quick-actions', variant: 'chart', defaultSize: { w: 12, h: 5 }, title: 'Ações rápidas', content: <CustomerQuickActions open={open} /> },
    { id: 'upcoming-deadlines', variant: 'chart', defaultSize: { w: 12, h: 9 }, title: 'Próximos vencimentos', content: <CustomerUpcomingDeadlines row={row} /> },
    { id: 'objectives-progress', variant: 'chart', defaultSize: { w: 8, h: 8 }, title: 'Progresso das ações', content: <CustomerObjectivesProgress row={row} /> },
    financialAccess && { id: 'mrr-variation', variant: 'chart', defaultSize: { w: 8, h: 7 }, title: 'Variação do MRR', content: <CustomerMrrVariation row={row} /> },
    financialAccess && { id: 'delinquency', variant: 'chart', defaultSize: { w: 8, h: 7 }, title: 'Inadimplência', content: <CustomerDelinquency row={row} /> },
    can('sales.read') && { id: 'sales-history', variant: 'chart', title: 'Histórico de vendas',
      content: table(sales, saleColumns, '/vendas') },
    financialAccess && { id: 'financial-info', variant: 'chart', title: 'Informações financeiras',
      actions: edit(editable && can('financial.write') ? () => open('financial', 'Editar informações financeiras', financialEditorFields, financial) : undefined),
      content: <ProfileFields bare title="Informações financeiras" record={financial} fields={customerFinancialFields} /> },
    financialAccess && { id: 'receivables', variant: 'chart', title: 'Recebíveis recentes',
      content: table(row.receivables, installmentColumns.filter(({ key }) => key !== 'installmentNumber')) },
    financialAccess && { id: 'mrr-history', variant: 'chart', title: 'Histórico de MRR', actions: registerMrr,
      content: <CustomerMrrHistory row={row} open={open} /> },
    { id: 'contacts', variant: 'chart', title: 'Pessoas de contato', actions: add('contacts', 'Pessoas de contato', contactPersonFields),
      content: <ProfileCollection bare title="Pessoas de contato" section="contacts" data={row.contacts} fields={contactPersonFields} editable={editable} open={open} /> },
    { id: 'interactions', variant: 'chart', title: 'Interações', actions: add('interactions', 'Interações', interactionFields),
      content: <ProfileCollection bare title="Interações" section="interactions" data={row.interactions} fields={interactionFields}
        columns={interactionColumns} editable={editable} open={open} /> },
    { id: 'commercial', variant: 'chart', title: 'Informações comerciais',
      actions: edit(editProfile('Editar informações comerciais', commercialEditorFields)),
      content: <ProfileFields bare title="Informações comerciais" record={row} fields={customerCommercialFields.filter(({ key }) => key !== 'tags')} /> },
    { id: 'opportunities', variant: 'chart', title: 'Oportunidades', actions: add('opportunities', 'Oportunidades', opportunityFields),
      content: <ProfileCollection bare title="Oportunidades" section="opportunities" data={row.opportunities} fields={opportunityFields}
        columns={[{ key: 'amount', label: 'Valor estimado', type: 'money' }, { key: 'status', label: 'Situação', type: 'status' }]}
        editable={editable} open={open} /> },
    { id: 'tags', variant: 'chart', title: 'Tags', actions: add('tags', 'Tags', tagFields),
      content: <ProfileCollection bare title="Tags" section="tags" data={row.tags} fields={tagFields} editable={editable} open={open} /> },
  ];

  return (
    <>
    <div className="flex min-w-0 flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row">
    <Tabs.Root value={tab} onValueChange={onTabChange} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
      <Tabs.List
        aria-label="Detalhes do cliente"
        className="flex shrink-0 gap-1 overflow-x-auto bg-layered-shell px-2 pt-2 shadow-[inset_0_-1px_var(--border)]"
      >
        {tabs.map(([key, title, Icon]) => (
          <Tabs.Trigger
            key={key}
            value={key}
            className="group flex min-h-13 shrink-0 grow items-center gap-2 rounded-t-xl border border-transparent px-3 py-2 text-left text-sm whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=active]:border-border data-[state=active]:border-b-background data-[state=active]:bg-background data-[state=active]:font-semibold data-[state=active]:text-foreground"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card group-data-[state=active]:border-transparent group-data-[state=active]:bg-primary/15 group-data-[state=active]:text-primary">
              <Icon size={16} aria-hidden="true" />
            </span>
            {title}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <div className="p-3 lg:min-h-0 lg:flex-1 lg:overflow-auto">
        <Tabs.Content value="overview">
          {overviewLayout.ready ? <CustomerOverviewGrid
            key={workspace.id}
            personalizing={personalizing}
            onPersonalizingEnd={onPersonalizingEnd}
            panelContainer={panelContainer}
            savedLayout={overviewLayout.layout}
            onLayoutChange={overviewLayout.save}
            legacyStorageKey={['customer-overview', session.account.id, session.user.id, workspace.id, row.id].join(':')}
            cards={[
              { id: 'mrr', variant: 'chart', title: 'MRR atual', actions: registerMrr, content: <CustomerMrr row={row} financial={financial} open={open} /> },
              { id: 'health', variant: 'chart', title: 'Saúde do cliente',
                actions: editable && <Button size="small" variant="outline" onClick={() =>
                  open('profile', 'Editar avaliação do cliente', healthFields, { ...row, contactCadenceDays: row.contactCadenceDays ?? 7 })}>Editar avaliação</Button>,
                content: <CustomerHealth row={row} /> },
              { id: 'milestones', variant: 'chart', title: 'Conquistas',
                content: <CustomerAccountPlan row={row} open={open} general /> },
              { id: 'actions', variant: 'chart' as const, defaultSize: { w: 24, h: Math.min(24, 4 + Math.max(1, rows(row.objectives).length) * 5) }, title: 'Ações',
                actions: <div className="flex items-center gap-2">
                  <CustomerActionsSummary row={row} />
                  {editable && (
                    <Button size="small" variant="outline" onClick={() => open('objectives', 'Nova ação', planFields, undefined, true)}>
                      <Plus size={14} aria-hidden="true" /> Nova ação
                    </Button>
                  )}
                </div>,
                content: <CustomerActions row={row} open={open} /> },
              ...optionalCards.filter((card): card is CustomerOverviewCard => !!card)
                .map((card) => ({ ...card, defaultHidden: true })),
            ]}
          /> : <div aria-busy="true" aria-label="Carregando visão geral" className="min-h-96 animate-pulse rounded-xl bg-surface-subtle" />}
        </Tabs.Content>
        <Tabs.Content value="registration" className="grid gap-4">
          <ProfileFields Icon={IdCard} title="Cadastro" description="Dados de identificação do cliente"
            record={{ ...row, personType }} fields={customerRegistrationFields.filter(({ key }) => !['notes', 'avatarUrl'].includes(key))}
            onEdit={editProfile('Editar dados cadastrais complementares', registrationEditorFields)} />
          <ProfileFields Icon={Contact} title="Contato principal" description="Canais oficiais de comunicação" record={row} fields={customerContactFields}
            onEdit={editProfile('Editar canais de contato', contactEditorFields)} />
          <AddressList data={row.addresses} legacyAddress={row.address} editable={editable} open={open} />
        </Tabs.Content>
        <Tabs.Content value="notes" className="grid gap-5">
          <ProfileFields Icon={FileText} title="Observações" description="Anotações internas sobre o cliente" columns={2} record={row} fields={[{ key: 'notes', label: 'Anotações do cliente' }]}
            onEdit={editProfile('Editar anotações', [{ key: 'notes', label: 'Anotações', type: 'textarea', full: true }])} />
          <ProfileCollection Icon={Paperclip} title="Arquivos" description="Documentos anexados ao cliente" section="attachments" data={row.attachments}
            fields={attachmentFields} editable={editable} open={open} />
        </Tabs.Content>
        <Tabs.Content value="history">
          <CustomerHistory row={row} />
        </Tabs.Content>
      </div>
    </Tabs.Root>
    {personalizing && <aside ref={setPanelContainer} aria-label="Personalização da visão geral" className="min-w-0 lg:w-80 lg:shrink-0" />}
    </div>
    <ModalPresence>
      {editor && <ResourceForm {...editor} key={editor.key} onClose={() => setEditor(undefined)} />}
    </ModalPresence>
    </>
  );
}
