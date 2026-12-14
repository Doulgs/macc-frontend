'use client';

import { MapPin, Pencil, Plus, type LucideIcon } from 'lucide-react';
import type { ApiRow } from '@/api';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/contexts/workspace';
import { cn, dateLabel, money } from '@/utils';
import { labels } from '../constants/resource-definitions.constants';
import {
  addressEditorFields, commercialEditorFields, contactEditorFields, contactPersonFields, financialEditorFields,
  registrationEditorFields,
} from '../constants/customer-profile.constants';
import type { ColumnSpec, FieldSpec } from '../types/resource-definitions.types';
import { rowValue } from '../utils/row-value';
import { rows } from '../utils/rows';
import { StatusBadge } from './entity-table';

type Open = (section: string, title: string, fields: FieldSpec[], item?: ApiRow, collection?: boolean) => void;

// Select options give coded values (BUSINESS, WHATSAPP...) their readable label.
const optionLabels = new Map(
  [registrationEditorFields, contactEditorFields, addressEditorFields, commercialEditorFields, financialEditorFields, contactPersonFields]
    .flat()
    .flatMap((field) => (field.options ?? []).map((option) => [field.key + ':' + option.value, option.label] as const)),
);

const wideFields = ['notes', 'address', 'description', 'financialNotes'];

function useDisplay() {
  const { workspace } = useWorkspace();
  return function format(field: ColumnSpec, record: ApiRow): React.ReactNode {
    const value = rowValue(record, field.key, field.aliases);
    if (value === null || value === undefined || value === '') return undefined;
    if (field.type === 'status') return <StatusBadge value={value} />;
    if (field.type === 'money') return money(value, workspace.currency);
    if (field.type === 'date') return dateLabel(value, workspace.timezone);
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join(', ') || undefined;
    if (typeof value === 'string' || typeof value === 'number') {
      const text = String(value);
      return optionLabels.get(field.key + ':' + text) ?? labels[text] ?? text;
    }
    return undefined;
  };
}

/** Read-only list of label/value pairs. */
export function FieldList({ record, fields, columns = 3 }: { record: ApiRow; fields: ColumnSpec[]; columns?: 2 | 3 }) {
  const display = useDisplay();
  return (
    <dl className={cn('grid gap-x-8', columns === 3 ? 'sm:grid-cols-2 xl:grid-cols-3' : 'sm:grid-cols-2')}>
      {fields.map((field) => {
        const value = display(field, record);
        return (
          <div key={field.key} className={cn('min-w-0 border-b border-border py-3', wideFields.includes(field.key) && 'col-span-full')}>
            <dt className="text-xs text-muted-foreground">{field.label}</dt>
            <dd className={cn('mt-1 text-sm break-words whitespace-pre-wrap', value === undefined ? 'text-muted-foreground' : 'font-medium')}>
              {value ?? 'Não informado'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function SectionHeader({ title, description, Icon, action }: {
  title: string; description?: string; Icon?: LucideIcon; action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        {Icon && <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={18} /></span>}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
      </div>
      {action}
    </header>
  );
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="outline" size="small" onClick={onClick} aria-label={label}>
      <Pencil size={14} aria-hidden="true" /> Editar
    </Button>
  );
}

/** A titled panel with a field list; `bare` drops the panel when a card already provides the frame. */
export function ProfileFields({ title, description, Icon, record, fields, onEdit, bare = false, columns }: {
  title: string;
  description?: string;
  Icon?: LucideIcon;
  record: ApiRow;
  fields: ColumnSpec[];
  onEdit?: () => void;
  bare?: boolean;
  columns?: 2 | 3;
}) {
  const list = <FieldList record={record} fields={fields} columns={columns ?? (bare ? 2 : 3)} />;
  if (bare) return list;
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
      <SectionHeader title={title} description={description} Icon={Icon}
        action={onEdit && <EditButton label={'Editar ' + title.toLocaleLowerCase('pt-BR')} onClick={onEdit} />} />
      <div className="px-5 pb-2">{list}</div>
    </section>
  );
}

/** Repeating records (contacts, interactions, files...) as compact item panels. */
export function ProfileCollection({ title, description, Icon, section, data, fields,
  columns = fields.map(({ key, label }) => ({ key, label })), editable, open, bare = false }: {
  title: string;
  description?: string;
  Icon?: LucideIcon;
  section: string;
  data: unknown;
  fields: FieldSpec[];
  columns?: ColumnSpec[];
  editable: boolean;
  open: Open;
  bare?: boolean;
}) {
  const items = rows(data);
  const add = editable && (
    <Button variant="outline" size="small" onClick={() => open(section, 'Adicionar · ' + title, fields, undefined, true)}>
      <Plus size={14} aria-hidden="true" /> Adicionar
    </Button>
  );
  const list = items.length ? (
    <ul className="grid gap-3">
      {items.map((item) => (
        <li key={item.id} className="min-w-0 rounded-xl border border-border bg-card px-4 pt-3 pb-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold">{String(item.name ?? item.label ?? item.channel ?? title)}</p>
            {editable && (
              <Button variant="ghost" size="icon" className="size-8 min-h-8" aria-label={'Editar ' + String(item.name ?? item.label ?? title)}
                onClick={() => open(section, 'Editar · ' + title, fields, item, true)}><Pencil size={14} aria-hidden="true" /></Button>
            )}
          </div>
          <FieldList record={item} fields={columns} columns={2} />
        </li>
      ))}
    </ul>
  ) : <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">Nenhum registro.</p>;

  if (bare) return list;
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
      <SectionHeader title={title} description={description} Icon={Icon} action={add} />
      <div className="p-5">{list}</div>
    </section>
  );
}

/** Addresses as formatted postal blocks instead of one field per line. */
export function AddressList({ data, legacyAddress, editable, open }: {
  data: unknown; legacyAddress?: unknown; editable: boolean; open: Open;
}) {
  const items = rows(data);
  const text = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
  const join = (parts: unknown[], separator: string) => parts.map(text).filter(Boolean).join(separator);
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
      <SectionHeader title="Endereços" description={items.length ? items.length + (items.length === 1 ? ' endereço' : ' endereços') : undefined}
        Icon={MapPin} action={editable && (
          <Button variant="outline" size="small" onClick={() => open('addresses', 'Adicionar · Endereços', addressEditorFields, undefined, true)}>
            <Plus size={14} aria-hidden="true" /> Adicionar
          </Button>
        )} />
      <div className="grid gap-3 p-5 md:grid-cols-2">
        {text(legacyAddress) && (
          <article className="rounded-xl border border-border p-4">
            <p className="text-sm font-semibold">Endereço cadastrado</p>
            <p className="mt-2 text-sm whitespace-pre-wrap text-muted-foreground">{text(legacyAddress)}</p>
          </article>
        )}
        {items.map((item) => {
          const type = optionLabels.get('type:' + text(item.type)) ?? text(item.type);
          const primary = item.isPrimary === true || item.isPrimary === 'true';
          const street = join([join([item.street, item.number], ', '), item.complement], ' · ');
          const region = join([item.neighborhood, join([item.city, item.state], '/')], ' — ');
          return (
            <article key={item.id} className={cn('min-w-0 rounded-xl border p-4', primary ? 'border-primary/40 bg-primary/5' : 'border-border')}>
              <header className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{text(item.label) || 'Endereço'}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {type && <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-xs text-muted-foreground">{type}</span>}
                    {primary && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Principal</span>}
                  </div>
                </div>
                {editable && (
                  <Button variant="ghost" size="icon" className="size-8 min-h-8" aria-label={'Editar endereço ' + (text(item.label) || '')}
                    onClick={() => open('addresses', 'Editar · Endereços', addressEditorFields, item, true)}><Pencil size={14} aria-hidden="true" /></Button>
                )}
              </header>
              <address className="mt-3 space-y-0.5 text-sm not-italic">
                <p>{street || <span className="text-muted-foreground">Logradouro não informado</span>}</p>
                {region && <p className="text-muted-foreground">{region}</p>}
                {(text(item.zipCode) || text(item.country)) && (
                  <p className="text-muted-foreground">{join([text(item.zipCode) && 'CEP ' + text(item.zipCode), item.country], ' · ')}</p>
                )}
              </address>
            </article>
          );
        })}
        {!items.length && !text(legacyAddress) && (
          <p className="col-span-full rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">Nenhum endereço cadastrado.</p>
        )}
      </div>
    </section>
  );
}
