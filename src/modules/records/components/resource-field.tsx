'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, inputClassName, Textarea, Input } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { IconPicker } from '@/components/ui/icon-picker';
import { ColorPicker } from '@/components/ui/color-picker';
import { DatePicker } from '@/components/ui/date-picker';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { useScopedQuery } from '@/contexts/workspace';
import { rowName } from '../utils/row-name';
import { type FieldSpec } from '../types/resource-definitions.types';

export function ResourceField({
  spec,
  prefix = '',
  value,
  error,
  onChange,
}: {
  spec: FieldSpec;
  prefix?: string;
  value?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [lookupPage, setLookupPage] = useState(0);
  const name = prefix + spec.key;
  const lookup = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(
    spec.resource ?? '/unused',
    { page: lookupPage, size: 50, ...spec.params },
    { enabled: !!spec.resource },
  );
  const page = lookup.data ? normalizePage(lookup.data) : undefined;
  const selectOptions =
    spec.options ?? page?.items.map((row) => ({ value: row.id, label: rowName(row) })) ?? [];
  const renderedOptions =
    value && !selectOptions.some((option) => option.value === value)
      ? [{ value, label: 'Seleção atual' }, ...selectOptions]
      : selectOptions;
  return (
    <Field
      label={spec.label + (!spec.required ? ' (opcional)' : '')}
      error={error}
      hint={
        spec.type === 'amount'
          ? 'Ex.: 1250,50'
          : lookup.isError && spec.resource
            ? 'Falha ao buscar opções.'
            : undefined
      }
      className={spec.full ? 'col-span-full' : undefined}
    >
      {(props) => {
        const common = {
          ...props,
          className: inputClassName,
          name,
          value: value ?? '',
          required: spec.required,
          onChange: (
            event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
          ) => onChange(event.target.value),
        };
        if (spec.type === 'icon')
          return <IconPicker id={props.id} name={name} value={value ?? ''} onValueChange={onChange} />;
        if (spec.type === 'color')
          return <ColorPicker id={props.id} name={name} value={value ?? ''} onValueChange={onChange} allowClear />;
        if (spec.type === 'select')
          return (
            <>
              <Select {...props} name={name} value={value ?? ''} onValueChange={onChange}>
                <option value="">
                  {lookup.isPending && spec.resource ? 'Carregando…' : 'Selecione'}
                </option>
                {renderedOptions.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              {spec.resource && (lookupPage > 0 || (page?.totalPages ?? 0) > 1) && (
                <div className="table-actions flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="small"
                    disabled={lookupPage === 0}
                    onClick={() => setLookupPage(lookupPage - 1)}
                  >
                    Opções anteriores
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="small"
                    disabled={!page || lookupPage + 1 >= page.totalPages}
                    onClick={() => setLookupPage(lookupPage + 1)}
                  >
                    Mais opções
                  </Button>
                </div>
              )}
            </>
          );
        if (spec.type === 'date')
          return (
            <DatePicker
              {...props}
              name={name}
              value={value ?? ''}
              required={spec.required}
              onValueChange={onChange}
            />
          );
        if (spec.type === 'textarea')
          return <Textarea {...common} rows={3} maxLength={spec.max ?? 500} />;
        return (
          <Input
            {...common}
            type={spec.type === 'amount' ? 'text' : (spec.type ?? 'text')}
            min={spec.type === 'number' ? spec.min : undefined}
            max={spec.type === 'number' ? spec.max : undefined}
            maxLength={
              spec.type === 'amount'
                ? 22
                : spec.type === 'text' || spec.type === 'email' || !spec.type
                  ? (spec.max ?? 254)
                  : undefined
            }
            inputMode={spec.type === 'amount' ? 'decimal' : undefined}
          />
        );
      }}
    </Field>
  );
}
