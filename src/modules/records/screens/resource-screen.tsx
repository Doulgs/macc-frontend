'use client';
import { DatePicker } from '@/components/ui/date-picker';
import { ModalPresence } from '@/components/ui/dialog';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeftRight, FileUp, Plus, Search } from 'lucide-react';
import { PageHeading } from '@/components/layout/page-heading';
import { ExpandableSearch } from '@/components/ui/search-input';
import { List } from '@/components/ui/list';
import { Pagination } from '@/components/ui/pagination';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { FilterPopover } from '@/components/ui/filter-popover';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { EntityTable } from '../components/entity-table';
import { ResourceField } from '../components/resource-field';
import { ResourceForm } from '../components/resource-form';
import { resources, transferFields } from '../constants/resource-definitions.constants';

import { parseFilters } from '../utils/parse-filters';
import { type Editor, type Filters } from '../types/resource-screen.types';
import { populated } from '../utils/populated';
import { emptyFilters } from '../constants/resource-screen.constants';
import { RecordActions, recordEditor } from '../components/record-actions';
import { CatalogImportDialog } from '../components/catalog-import';

export function ResourceScreen({
  resource,
  initialCreate,
  queryFilters,
  heading,
  headerNavigation,
}: {
  resource: string;
  initialCreate?: string;
  queryFilters?: Record<string, unknown>;
  heading?: string;
  headerNavigation?: React.ReactNode;
}) {
  const spec = resources[resource];
  const { workspace, can, feature } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState(() => parseFilters(queryFilters, spec));
  const [draft, setDraft] = useState(filters);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [importing, setImporting] = useState(false);
  const [sort, setSort] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterError, setFilterError] = useState('');
  const requiredFeature =
    spec.feature ?? (resource === 'budgets' ? 'BUDGETS' : 'FINANCIAL_CORE');
  const permitted = can(spec.read) && feature(requiredFeature);
  const allowCreate = permitted && can(spec.write);
  const createEditor = (type?: string): Editor => ({
    title:
      type === 'EXPENSE' ? 'Nova despesa' : type === 'INCOME' ? 'Nova receita' : spec.createLabel,
    path: spec.path,
    fields: spec.fields,
    collection: resource === 'sales' ? 'items' : resource === 'budgets' ? 'lines' : undefined,
    defaults: type || spec.fixedFilters ? { ...spec.fixedFilters, ...(type ? { type } : {}) } : undefined,
    onSave: (row) => {
      if (row?.id && spec.detailRoute && (resource === 'budgets' || resource === 'sales'))
        router.push(spec.detailRoute + '/' + row.id);
    },
  });
  const transferEditor: Editor = {
    title: 'Nova transferência',
    path: '/transfers',
    fields: transferFields,
    submitLabel: 'Transferir',
  };
  const [editor, setEditor] = useState<Editor | undefined>(() => {
    if (initialCreate === 'transfer' && resource === 'accounts')
      return permitted && can('transfers.create') ? transferEditor : undefined;
    return allowCreate && initialCreate ? createEditor(initialCreate) : undefined;
  });
  const params = {
    page,
    size: pageSize,
    ...populated(filters),
    ...spec.fixedFilters,
    ...(sort ? { sort } : {}),
  };
  const query = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(spec.path, params, {
    enabled: permitted,
  });
  const result = query.data ? normalizePage(query.data) : undefined;
  const hasFilters = Object.values(filters).some(Boolean);

  function apply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
      setFilterError('A data final deve vir após a inicial.');
      return;
    }
    selectFilters(draft);
  }

  function selectFilters(next: Filters) {
    setDraft(next);
    setFilters(next);
    setPage(0);
    setFilterError('');
    setFilterOpen(false);
    const params = new URLSearchParams(populated(next)).toString();
    router.replace(pathname + (params ? '?' + params : ''), { scroll: false });
  }

  function reset() {
    selectFilters(emptyFilters);
  }

  const filterForm = (
    <form
      className="filter-bar grid grid-cols-2 items-end gap-3 [&>.field:first-child]:col-span-full [&>.field-error]:col-span-full"
      onSubmit={apply}
    >
      {spec.statuses && (
        <Field label="Situação">
          {(props) => (
            <Select
              {...props}
              className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
              value={draft.status}
              onValueChange={(e) => setDraft({ ...draft, status: e })}
            >
              <option value="">Todas</option>
              {spec.statuses?.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      {spec.typeFilter && (
        <Field label="Tipo">
          {(props) => (
            <Select
              {...props}
              className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
              value={draft.type}
              onValueChange={(e) => setDraft({ ...draft, type: e })}
            >
              <option value="">Todos</option>
              {spec.typeFilter?.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      {spec.dateFilter &&
        (['startDate', 'endDate'] as const).map((key, index) => (
          <Field key={key} label={index ? 'Até' : 'De'}>
            {(props) => (
              <DatePicker
                {...props}
                value={draft[key] ?? ''}
                onValueChange={(value) => setDraft((current) => ({ ...current, [key]: value }))}
              />
            )}
          </Field>
        ))}
      {spec.accountFilter && (
        <ResourceField
          spec={{
            key: 'financialAccountId',
            label: 'Conta',
            type: 'select',
            resource: '/financial-accounts',
          }}
          value={draft.financialAccountId}
          onChange={(value) => setDraft({ ...draft, financialAccountId: value })}
        />
      )}
      <Button variant="outline" size="small">
        <Search size={15} /> Aplicar
      </Button>
      {hasFilters && (
        <Button type="button" variant="ghost" size="small" onClick={reset}>
          Limpar
        </Button>
      )}
      {filterError && (
        <p className="field-error text-xs leading-5 text-danger" role="alert">
          {filterError}
        </p>
      )}
    </form>
  );
  return (
    <section data-layout="list-page" className="flex min-h-0 flex-col lg:h-full">
      <PageHeading
        eyebrow={spec.group}
        title={heading ?? spec.title}
        actions={
          <>
            {permitted && (
              <div className="flex flex-wrap items-center gap-2">
                <ExpandableSearch
                  placeholder="Buscar por nome ou descrição…"
                  maxLength={160}
                  value={draft.q}
                  onChange={(event) => setDraft({ ...draft, q: event.target.value })}
                  onSearch={() => selectFilters({ ...filters, q: draft.q })}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <FilterPopover
                    open={filterOpen}
                    count={Object.keys(populated(filters)).length}
                    onOpenChange={(open) => {
                      if (open) setDraft(filters);
                      setFilterOpen(open);
                    }}
                  >
                    {filterForm}
                  </FilterPopover>
                  {hasFilters && (
                    <Button type="button" variant="ghost" size="small" onClick={reset}>
                      Limpar filtros
                    </Button>
                  )}
                </div>
              </div>
            )}
            {headerNavigation}
            {resource === 'accounts' && can('transfers.create') && (
              <Button variant="outline" onClick={() => setEditor(transferEditor)}>
                <ArrowLeftRight size={17} /> Transferir
              </Button>
            )}
            {allowCreate && (resource === 'products' || resource === 'services') && (
              <Button variant="outline" onClick={() => setImporting(true)}>
                <FileUp size={17} /> Importar
              </Button>
            )}
            {allowCreate && (
              <Button onClick={() => setEditor(createEditor())}>
                <Plus size={18} /> {spec.createLabel}
              </Button>
            )}
          </>
        }
      />
      <List className="flex-1">
        {!permitted ? (
          <EmptyState
            title="Acesso restrito"
            detail="Seu papel neste workspace não permite consultar estes dados."
          />
        ) : query.isPending ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorState error={query.error} retry={() => void query.refetch()} />
        ) : !result?.items.length ? (
          <div className="grid min-h-48 flex-1 place-items-center">
            <EmptyState
              title={
                hasFilters ? 'Nenhum resultado para estes filtros' : 'Nenhum registro neste workspace'
              }
              detail={
                hasFilters
                  ? 'Altere os filtros para ampliar a busca.'
                  : 'Os registros deste workspace aparecerão aqui.'
              }
              action={
                hasFilters ? (
                  <Button size="small" variant="outline" onClick={reset}>
                    Limpar filtros
                  </Button>
                ) : allowCreate ? (
                  <Button size="small" variant="outline" onClick={() => setEditor(createEditor())}>
                    {spec.createLabel}
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <EntityTable
            rows={result.items}
            columns={spec.columns}
            detailRoute={spec.detailRoute}
            onOpenRow={resource === 'customers'
              ? (row) => router.push('/clientes/' + row.id)
              : resource === 'products' && allowCreate
                ? (row) => setEditor(recordEditor(spec, row))
                : undefined}
            actions={(row) => <RecordActions spec={spec} row={row} open={setEditor} />}
            sort={sort}
            sortBy={(key) => {
              setSort(key + (sort === key + ',asc' ? ',desc' : ',asc'));
              setPage(0);
            }}
          />
        )}
        {!!result?.totalItems && (
          <List.Footer>
            <Pagination
              page={page + 1}
              pageSize={pageSize}
              totalItems={result.totalItems}
              disabled={query.isFetching}
              onPageChange={(next) => setPage(next - 1)}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(0);
              }}
            />
          </List.Footer>
        )}
      </List>
      <ModalPresence>
        {editor && (
          <ResourceForm
            key={workspace.id + editor.path + editor.title}
            {...editor}
            onClose={() => setEditor(undefined)}
          />
        )}
        {importing && (
          <CatalogImportDialog
            key={workspace.id}
            defaultKind={resource === 'services' ? 'SERVICE' : 'PRODUCT'}
            onClose={() => setImporting(false)}
          />
        )}
      </ModalPresence>
    </section>
  );
}
