'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, inputClassName, Textarea, Input } from '@/components/ui/fields';
import { Select, type SelectOption } from '@/components/ui/select';
import { IconPicker } from '@/components/ui/icon-picker';
import { ColorPicker } from '@/components/ui/color-picker';
import { DatePicker } from '@/components/ui/date-picker';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { useScopedQuery } from '@/contexts/workspace';
import { cn } from '@/utils';
import { rowName } from '../utils/row-name';
import { unitName } from '../utils/unit-name';
import { type FieldSpec } from '../types/resource-definitions.types';

export function ResourceField({
  spec,
  prefix = '',
  value,
  error,
  onChange,
  tone,
}: {
  spec: FieldSpec;
  prefix?: string;
  value?: string;
  error?: string;
  onChange: (value: string) => void;
  /** Highlights the typed value, e.g. a sale price below cost. */
  tone?: 'danger';
}) {
  const [lookupPage, setLookupPage] = useState(0);
  const name = prefix + spec.key;
  const lookup = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(
    spec.resource ?? '/unused',
    { page: lookupPage, size: 50, ...spec.params },
    { enabled: !!spec.resource },
  );
  const page = lookup.data ? normalizePage(lookup.data) : undefined;
  const units = spec.resource === '/catalog-items/units';
  const selectOptions: SelectOption[] =
    spec.options ??
    page?.items.map((row) =>
      units
        ? { value: row.id, label: `${row.id} | ${unitName(row)}`, selectedLabel: row.id }
        : { value: row.id, label: rowName(row) },
    ) ??
    [];
  const renderedOptions =
    value && !selectOptions.some((option) => option.value === value)
      ? [{ value, label: units ? value : 'Seleção atual' }, ...selectOptions]
      : selectOptions;
  return (
    <Field
      label={spec.label}
      required={spec.required}
      error={error}
      hint={lookup.isError && spec.resource ? 'Falha ao buscar opções.' : undefined}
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
              <Select
                {...props}
                name={name}
                required={spec.required}
                badge={spec.badge}
                value={value ?? ''}
                onValueChange={onChange}
                options={[
                  { value: '', label: lookup.isPending && spec.resource ? 'Carregando…' : 'Selecione' },
                  ...renderedOptions,
                ]}
              />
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
        const input = (
          <Input
            {...common}
            className={cn(
              inputClassName,
              spec.prefix && 'pl-12',
              spec.suffix && 'pr-12',
              tone === 'danger' && 'text-danger',
            )}
            type={spec.type === 'amount' ? 'text' : (spec.type ?? 'text')}
            min={spec.type === 'number' ? spec.min : undefined}
            max={spec.type === 'number' ? spec.max : undefined}
            maxLength={
              spec.type === 'amount'
                ? undefined
                : spec.type === 'text' || spec.type === 'email' || !spec.type
                  ? (spec.max ?? 254)
                  : undefined
            }
            masc={spec.type === 'amount' ? (spec.masc ?? 'money') : undefined}
            placeholder={spec.placeholder ?? (spec.type === 'amount' ? 'Ex.: 1250,50' : undefined)}
          />
        );
        if (!spec.prefix && !spec.suffix) return input;
        return (
          <div className="relative">
            {input}
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-y-0 flex items-center text-sm font-medium',
                tone === 'danger' ? 'text-danger' : 'text-muted-foreground',
                spec.prefix ? 'left-4' : 'right-4',
              )}
            >
              {spec.prefix ?? spec.suffix}
            </span>
          </div>
        );
      }}
    </Field>
  );
}
