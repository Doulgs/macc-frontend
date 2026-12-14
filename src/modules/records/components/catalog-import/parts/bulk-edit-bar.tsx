'use client';

import { useState } from 'react';
import { Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, inputClassName } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { productOrigins } from '../../../constants/resource-definitions.constants';
import { toDecimal } from '../core/import-values';
import type { ImportItemValues } from '../core/catalog-import.types';

type BulkField = 'marginPercent' | 'icmsRate' | 'ipiRate' | 'pisRate' | 'cofinsRate' | 'issRate' | 'ncm' | 'cfop' | 'origin' | 'unit';

const bulkFields: { field: BulkField; label: string; kind: 'decimal' | 'code' | 'origin' | 'text' }[] = [
  { field: 'marginPercent', label: 'Margem (%)', kind: 'decimal' },
  { field: 'icmsRate', label: 'ICMS (%)', kind: 'decimal' },
  { field: 'ipiRate', label: 'IPI (%)', kind: 'decimal' },
  { field: 'pisRate', label: 'PIS (%)', kind: 'decimal' },
  { field: 'cofinsRate', label: 'COFINS (%)', kind: 'decimal' },
  { field: 'issRate', label: 'ISS (%)', kind: 'decimal' },
  { field: 'ncm', label: 'NCM', kind: 'code' },
  { field: 'cfop', label: 'CFOP', kind: 'code' },
  { field: 'origin', label: 'Origem', kind: 'origin' },
  { field: 'unit', label: 'Unidade', kind: 'text' },
];

/** Applies one value to every selected row: the ERP-style "change in batch". */
export function BulkEditBar({ selected, onApply }: {
  selected: number;
  onApply: (changes: Partial<ImportItemValues>) => void;
}) {
  const [field, setField] = useState<BulkField>('marginPercent');
  const [value, setValue] = useState('');
  const spec = bulkFields.find((item) => item.field === field)!;
  const parsed = spec.kind === 'decimal' ? toDecimal(value)
    : spec.kind === 'code' ? value.replace(/\D/g, '') : value.trim().toUpperCase();
  const invalid = value.trim() !== '' && (parsed === null || parsed === '');

  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (invalid || !selected) return;
        onApply({ [field]: parsed ?? '' });
      }}
    >
      <span aria-hidden="true" className="mb-1 grid size-9 place-items-center rounded-xl bg-accent text-primary"><Wand2 size={17} /></span>
      <Field label="Alterar em lote" className="w-44">
        {(props) => (
          <Select {...props} value={field} onValueChange={(next) => { setField(next as BulkField); setValue(''); }}>
            {bulkFields.map((item) => <option key={item.field} value={item.field}>{item.label}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Novo valor" error={invalid ? 'Valor inválido.' : undefined} className="w-44">
        {(props) => spec.kind === 'origin' ? (
          <Select {...props} value={value} onValueChange={setValue}>
            <option value="">Limpar</option>
            {productOrigins.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Select>
        ) : (
          <Input {...props} className={inputClassName} value={value} inputMode={spec.kind === 'text' ? 'text' : 'decimal'}
            placeholder={spec.kind === 'decimal' ? 'Ex.: 35' : 'Vazio limpa o campo'} onChange={(event) => setValue(event.target.value)} />
        )}
      </Field>
      <Button type="submit" variant="secondary" disabled={!selected || invalid}>
        Aplicar em {selected} {selected === 1 ? 'item' : 'itens'}
      </Button>
    </form>
  );
}
