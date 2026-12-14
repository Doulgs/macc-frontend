'use client';

import { Fragment, useMemo, useState } from 'react';
import { AlertCircle, ChevronDown, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, inputClassName, RadioCard, RadioCardGroup } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { cn } from '@/utils';
import { productOrigins } from '../../../constants/resource-definitions.constants';
import { toDecimal } from '../core/import-values';
import { impliedMargin, invoiceCost, withPrice } from '../core/pricing';
import type { ItemErrors } from '../core/validate-item';
import type {
  ExistingPolicy, ImportItem, ImportItemField, ImportItemValues, PreviewAction, PricingMethod,
} from '../core/catalog-import.types';
import { BulkEditBar } from './bulk-edit-bar';

export type CostOptions = { includeIpi: boolean; includeSt: boolean };

type Filter = 'all' | 'errors' | 'new' | 'existing';

const money = (value: string) => {
  const parsed = toDecimal(value);
  return parsed ? Number(parsed).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—';
};

function Cell({ item, field, errors, onChange, className, placeholder, decimal }: {
  item: ImportItem;
  field: ImportItemField;
  errors?: ItemErrors;
  onChange: (field: ImportItemField, value: string) => void;
  className?: string;
  placeholder?: string;
  decimal?: boolean;
}) {
  const error = errors?.[field];
  return (
    <Input
      aria-label={field}
      aria-invalid={!!error}
      title={error}
      value={item[field] as string}
      placeholder={placeholder}
      masc={decimal ? (field === 'costPrice' || field === 'basePrice' ? 'money' : 'decimal') : undefined}
      onChange={(event) => onChange(field, event.target.value)}
      className={cn('h-8 min-h-0 py-0 shadow-none w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 text-sm tabular-nums outline-none transition-colors',
        'hover:border-control-border focus:border-primary focus:bg-card',
        error && 'border-danger/60 bg-danger-surface', className)}
    />
  );
}

export function ReviewStep({
  items, onItemsChange, errors, preview, method, onMethodChange, existing, onExistingChange, costOptions, onCostOptionsChange,
  hasSupplier, invoice,
}: {
  items: ImportItem[];
  onItemsChange: (items: ImportItem[]) => void;
  errors: Map<string, ItemErrors>;
  preview?: Map<string, PreviewAction>;
  method: PricingMethod;
  onMethodChange: (method: PricingMethod) => void;
  existing: ExistingPolicy;
  onExistingChange: (policy: ExistingPolicy) => void;
  costOptions: CostOptions;
  onCostOptionsChange: (options: CostOptions) => void;
  hasSupplier: boolean;
  invoice: boolean;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState<string>();
  const selected = items.filter((item) => item.selected);
  const visible = useMemo(() => items.filter((item) => filter === 'all'
    || (filter === 'errors' && errors.has(item.key))
    || (filter === 'new' && preview?.get(item.key) === 'CREATE')
    || (filter === 'existing' && preview?.get(item.key) === 'UPDATE')), [items, filter, errors, preview]);
  const counts = {
    errors: items.filter((item) => errors.has(item.key)).length,
    new: preview ? items.filter((item) => preview.get(item.key) === 'CREATE').length : undefined,
    existing: preview ? items.filter((item) => preview.get(item.key) === 'UPDATE').length : undefined,
  };

  const update = (key: string, change: (item: ImportItem) => ImportItem) =>
    onItemsChange(items.map((item) => (item.key === key ? change(item) : item)));

  function edit(item: ImportItem, field: ImportItemField, raw: string) {
    const value = ['costPrice', 'marginPercent', 'basePrice', 'icmsRate', 'ipiRate', 'pisRate', 'cofinsRate', 'issRate'].includes(field)
      ? raw.replace(',', '.') : raw;
    update(item.key, (current) => {
      const next = { ...current, [field]: value } as ImportItem;
      if (field === 'basePrice') {
        // A typed price wins; the margin follows it so the row stays consistent.
        const margin = impliedMargin(next, method);
        return { ...next, manualPrice: value.trim() !== '', marginPercent: margin ?? next.marginPercent };
      }
      if (['costPrice', 'marginPercent', 'icmsRate', 'issRate', 'pisRate', 'cofinsRate', 'kind'].includes(field))
        return withPrice({ ...next, manualPrice: field === 'marginPercent' ? false : next.manualPrice }, method);
      return next;
    });
  }

  function applyBulk(changes: Partial<ImportItemValues>) {
    onItemsChange(items.map((item) => {
      if (!item.selected) return item;
      const next = { ...item, ...changes };
      return 'marginPercent' in changes ? withPrice({ ...next, manualPrice: false }, method) : withPrice(next, method);
    }));
  }

  function changeCostOptions(options: CostOptions) {
    onCostOptionsChange(options);
    onItemsChange(items.map((item) => withPrice({ ...item, costPrice: invoiceCost(item, options) }, method)));
  }

  const allSelected = visible.length > 0 && visible.every((item) => item.selected);

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <section className="grid gap-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase">Formação do preço</h3>
          <RadioCardGroup value={method} onValueChange={(value) => {
            const next = value as PricingMethod;
            onMethodChange(next);
            onItemsChange(items.map((item) => withPrice(item, next)));
          }} className="sm:grid-cols-2">
            <RadioCard value="markup" title="Markup sobre o custo" description="Preço = custo × (1 + margem)." />
            <RadioCard value="margin" title="Margem líquida" description="Preço = custo ÷ (1 − margem − impostos da venda)." />
          </RadioCardGroup>
        </section>
        <section className="grid gap-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase">Itens já cadastrados</h3>
          <RadioCardGroup value={existing} onValueChange={(value) => onExistingChange(value as ExistingPolicy)} className="sm:grid-cols-2">
            <RadioCard value="UPDATE" title="Atualizar" description={`Atualiza preço, custo e tributos. Busca por ${hasSupplier ? 'código do fornecedor, ' : ''}SKU e código de barras.`} />
            <RadioCard value="SKIP" title="Manter como estão" description="Importa só os itens novos." />
          </RadioCardGroup>
        </section>
      </div>

      {invoice && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-surface-subtle px-4 py-3 text-sm">
          <span className="text-muted-foreground">Custo da nota inclui desconto e frete rateados. Somar também:</span>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-primary" checked={costOptions.includeIpi}
              onChange={(event) => changeCostOptions({ ...costOptions, includeIpi: event.target.checked })} />
            IPI
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-4 accent-primary" checked={costOptions.includeSt}
              onChange={(event) => changeCostOptions({ ...costOptions, includeSt: event.target.checked })} />
            ICMS-ST
          </label>
        </div>
      )}

      <BulkEditBar selected={selected.length} onApply={applyBulk} />

      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrar itens">
        {([
          ['all', `Todos (${items.length})`],
          ['errors', `Com pendência (${counts.errors})`],
          ...(counts.new !== undefined ? [['new', `Novos (${counts.new})`], ['existing', `Já cadastrados (${counts.existing})`]] : []),
        ] as [Filter, string][]).map(([value, label]) => (
          <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => setFilter(value)}
            className={cn('rounded-full px-3 py-1 text-xs font-medium transition-colors',
              filter === value ? 'bg-primary text-primary-foreground' : 'bg-surface-subtle text-muted-foreground hover:text-foreground',
              value === 'errors' && counts.errors > 0 && filter !== value && 'text-danger')}>
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[960px] text-sm">
          <thead className="bg-surface-subtle text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <input type="checkbox" aria-label="Selecionar todos" className="size-4 accent-primary" checked={allSelected}
                  onChange={(event) => {
                    const keys = new Set(visible.map((item) => item.key));
                    onItemsChange(items.map((item) => (keys.has(item.key) ? { ...item, selected: event.target.checked } : item)));
                  }} />
              </th>
              <th className="px-2 py-2.5 font-medium">Item</th>
              <th className="w-28 px-2 py-2.5 font-medium">SKU</th>
              <th className="w-16 px-2 py-2.5 font-medium">Un.</th>
              <th className="w-28 px-2 py-2.5 text-right font-medium">Custo</th>
              <th className="w-24 px-2 py-2.5 text-right font-medium">Margem %</th>
              <th className="w-28 px-2 py-2.5 text-right font-medium">Venda</th>
              <th className="w-28 px-2 py-2.5 font-medium">Situação</th>
              <th className="w-20 px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visible.map((item) => {
              const itemErrors = errors.get(item.key);
              const open = expanded === item.key;
              const action = preview?.get(item.key);
              const fiscalError = itemErrors && ['ncm', 'cest', 'cfop', 'origin', 'barcode', 'icmsRate', 'ipiRate', 'pisRate', 'cofinsRate', 'issRate', 'supplierCode']
                .some((field) => field in itemErrors);
              return (
                <Fragment key={item.key}>
                  <tr className={cn('align-middle', !item.selected && 'opacity-70', open && 'bg-surface-subtle/60')}>
                    <td className="px-3">
                      <input type="checkbox" aria-label={'Selecionar ' + item.name} className="size-4 accent-primary" checked={item.selected}
                        onChange={(event) => update(item.key, (current) => ({ ...current, selected: event.target.checked }))} />
                    </td>
                    <td className="px-1 py-1.5">
                      <div className="flex items-center gap-1">
                        <select aria-label="Tipo" value={item.kind} onChange={(event) => edit(item, 'kind', event.target.value)}
                          className={cn('h-6 shrink-0 rounded-md border-0 px-1.5 text-[11px] font-semibold',
                            item.kind === 'PRODUCT' ? 'bg-accent text-primary' : 'bg-warning-surface text-warning')}>
                          <option value="PRODUCT">Produto</option>
                          <option value="SERVICE">Serviço</option>
                        </select>
                        <Cell item={item} field="name" errors={itemErrors} onChange={(field, value) => edit(item, field, value)} />
                      </div>
                      {item.supplierCode && hasSupplier && <p className="px-2 text-[11px] text-muted-foreground">Cód. fornecedor {item.supplierCode}{item.quantity ? ` · Qtd. ${item.quantity}` : ''}</p>}
                    </td>
                    <td className="px-1"><Cell item={item} field="sku" errors={itemErrors} onChange={(field, value) => edit(item, field, value)} placeholder="—" /></td>
                    <td className="px-1"><Cell item={item} field="unit" errors={itemErrors} onChange={(field, value) => edit(item, field, value)} placeholder="UN" /></td>
                    <td className="px-1"><Cell item={item} field="costPrice" decimal errors={itemErrors} className="text-right" onChange={(field, value) => edit(item, field, value)} placeholder="0,00" /></td>
                    <td className="px-1"><Cell item={item} field="marginPercent" decimal errors={itemErrors} className="text-right" onChange={(field, value) => edit(item, field, value)} placeholder="—" /></td>
                    <td className="px-1"><Cell item={item} field="basePrice" decimal errors={itemErrors} className="text-right font-semibold" onChange={(field, value) => edit(item, field, value)} placeholder="0,00" /></td>
                    <td className="px-2">
                      {!item.selected ? (
                        <span className="text-xs text-muted-foreground">Fora da importação</span>
                      ) : itemErrors ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-danger" title={Object.values(itemErrors).join(' ')}>
                          <AlertCircle size={13} aria-hidden="true" /> {Object.keys(itemErrors).length} pendência{Object.keys(itemErrors).length > 1 ? 's' : ''}
                        </span>
                      ) : action ? (
                        <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          action === 'CREATE' ? 'bg-success-surface text-success' : 'bg-accent text-primary')}>
                          {action === 'CREATE' ? 'Novo' : existing === 'UPDATE' ? 'Atualiza' : 'Ignorado'}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">Pronto</span>}
                    </td>
                    <td className="px-2">
                      <div className="flex justify-end gap-1">
                        <Button type="button" variant="ghost" size="icon" className="size-8 min-h-8"
                          aria-label={open ? 'Fechar tributos' : 'Editar tributos'} aria-expanded={open}
                          onClick={() => setExpanded(open ? undefined : item.key)}>
                          <ChevronDown size={16} className={cn('transition-transform', open && 'rotate-180', fiscalError && 'text-danger')} />
                        </Button>
                        <Button type="button" variant="ghost" size="icon" className="size-8 min-h-8" aria-label={'Remover ' + item.name}
                          onClick={() => onItemsChange(items.filter((current) => current.key !== item.key))}>
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                  {open && (
                    <tr className="bg-surface-subtle/60">
                      <td />
                      <td colSpan={8} className="px-2 pb-4">
                        <FiscalEditor item={item} errors={itemErrors} hasSupplier={hasSupplier} onChange={(field, value) => edit(item, field, value)} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {!visible.length && (
              <tr><td colSpan={9} className="px-4 py-10 text-center text-sm text-muted-foreground">Nenhum item neste filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        Venda total dos selecionados: <strong className="text-foreground">{money(selected.reduce((sum, item) => sum + Number(toDecimal(item.basePrice) || 0), 0).toString())}</strong>.
        Só os itens marcados são importados.
      </p>
    </div>
  );
}

function FiscalEditor({ item, errors, hasSupplier, onChange }: {
  item: ImportItem;
  errors?: ItemErrors;
  hasSupplier: boolean;
  onChange: (field: ImportItemField, value: string) => void;
}) {
  const product = item.kind === 'PRODUCT';
  const fields: { field: ImportItemField; label: string; decimal?: boolean }[] = [
    ...(product ? [
      { field: 'barcode' as const, label: 'Código de barras' },
      { field: 'ncm' as const, label: 'NCM' },
      { field: 'cest' as const, label: 'CEST' },
      { field: 'cfop' as const, label: 'CFOP' },
      { field: 'icmsRate' as const, label: 'ICMS (%)', decimal: true },
      { field: 'ipiRate' as const, label: 'IPI (%)', decimal: true },
    ] : [{ field: 'issRate' as const, label: 'ISS (%)', decimal: true }]),
    { field: 'pisRate', label: 'PIS (%)', decimal: true },
    { field: 'cofinsRate', label: 'COFINS (%)', decimal: true },
    ...(hasSupplier ? [{ field: 'supplierCode' as const, label: 'Código no fornecedor' }] : []),
  ];
  return (
    <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3 lg:grid-cols-5">
      {fields.map(({ field, label, decimal }) => (
        <Field key={field} label={label} error={errors?.[field]}>
          {(props) => (
            <Input {...props} className={inputClassName} masc={decimal ? (field === 'costPrice' || field === 'basePrice' ? 'money' : 'decimal') : undefined}
              value={item[field] as string}
              onChange={(event) => onChange(field, event.target.value)} />
          )}
        </Field>
      ))}
      {product && (
        <Field label="Origem" error={errors?.origin} className="sm:col-span-2">
          {(props) => (
            <Select {...props} value={item.origin} onValueChange={(value) => onChange('origin', value)}>
              <option value="">Não informada</option>
              {productOrigins.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Select>
          )}
        </Field>
      )}
    </div>
  );
}
