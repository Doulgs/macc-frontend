'use client';
import { saveRecord } from '../services/records.service';
import { useRef, useState } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { IconPicker, PickerIcon } from '@/components/ui/icon-picker';
import { ColorPicker } from '@/components/ui/color-picker';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { workspaceHeaders, errorFields, errorMessage, type ApiRow } from '@/api';
import { currentMonth, money } from '@/utils';
import { useRefreshWorkspace, useWorkspace } from '@/contexts/workspace';
import { budgetLineFields, saleItemFields } from '../constants/resource-definitions.constants';
import { type FieldSpec } from '../types/resource-definitions.types';

import { type ResourceFormProps, type Payload } from '../types/resource-form.types';
import { initialFields } from '../utils/initial-fields';
import { parseFields } from '../utils/parse-fields';
import { ResourceField } from './resource-field';
import { salePreview } from '../utils/sale-preview';

export function ResourceForm({
  title,
  description,
  path,
  fields,
  row,
  method = 'post',
  collection,
  destructive,
  submitLabel = 'Salvar',
  includeVersion,
  defaults,
  onClose,
  onSave,
}: ResourceFormProps) {
  const { workspace } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const formRef = useRef<HTMLFormElement>(null);
  const focusError = () =>
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    );
  const collectionFields = collection === 'items' ? saleItemFields : budgetLineFields;
  const existingItems =
    collection && Array.isArray(row?.[collection]) ? (row[collection] as Payload[]) : [];
  const [lines, setLines] = useState(() =>
    collection
      ? Array.from({ length: Math.max(1, existingItems.length) }, (_, index) => index)
      : [],
  );
  const [lineSequence, setLineSequence] = useState(lines.length);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const { startDate, endDate } = currentMonth(workspace.timezone);
    const initial = initialFields(
      fields,
      {
        ...(collection === 'lines' ? { periodStart: startDate, periodEnd: endDate } : {}),
        ...defaults,
        ...row,
      },
      workspace.timezone,
    );
    return Object.assign(
      initial,
      ...lines.map((index) =>
        initialFields(collectionFields, existingItems[index], workspace.timezone, index + '.'),
      ),
    );
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [idempotency, setIdempotency] = useState<{
    key: string;
    fingerprint: string;
  }>();
  const setValue = (key: string, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const validation: Record<string, string> = {};
    const payload: Payload = parseFields(fields, values, '', validation);
    if (method === 'patch') {
      for (const field of fields) {
        if (field.type === 'icon' || field.type === 'color' ||
            (path.startsWith('/categories/') && field.key === 'description')) {
          payload[field.key] = values[field.key]?.trim() ?? '';
        }
      }
    }
    if (collection) {
      payload[collection] = lines.map((index) => {
        const prefix = index + '.';
        const item = parseFields(collectionFields, values, prefix, validation);
        if (collection === 'items' && !item.catalogItemId) {
          if (!item.description)
            validation[prefix + 'description'] = 'Informe uma descrição ou selecione um item.';
          if (item.unitPrice === undefined)
            validation[prefix + 'unitPrice'] = 'Informe o preço de um item avulso.';
        }
        return item;
      });
    }
    if (collection === 'lines' && String(payload.periodStart) > String(payload.periodEnd))
      validation.periodEnd = 'A data final deve vir após a inicial.';
    if (
      path === '/transfers' &&
      payload.sourceAccountId &&
      payload.sourceAccountId === payload.destinationAccountId
    )
      validation.destinationAccountId = 'Selecione outra conta.';
    if (path === '/transactions')
      Object.assign(payload, {
        currency: workspace.currency,
        status: 'SCHEDULED',
      });
    if (includeVersion && row?.version !== undefined) payload.version = row.version;
    setErrors(validation);
    if (Object.keys(validation).length) {
      focusError();
      return;
    }
    setBusy(true);
    try {
      const fingerprint = JSON.stringify(payload);
      const key = idempotency?.fingerprint === fingerprint ? idempotency.key : crypto.randomUUID();
      setIdempotency({ key, fingerprint });
      const { data } = await saveRecord<ApiRow>(method, path, payload, {
        headers: { ...workspaceHeaders(workspace.id), 'Idempotency-Key': key },
      });
      await refresh();
      toast.success('Operação concluída.');
      onSave?.(data);
      onClose();
    } catch (failure) {
      const invalid = Object.fromEntries(
        Object.entries(errorFields(failure)).map(([field, messages]) => {
          const nested = field.match(/^(?:lines|items)\[(\d+)\]\.(.+)$/);
          const key = nested ? lines[Number(nested[1])] + '.' + nested[2] : field;
          return [key, messages[0] ?? 'Revise este campo.'];
        }),
      );
      setErrors(invalid);
      focusError();
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  function addLine() {
    setLines((current) => [...current, lineSequence]);
    setValues((current) => ({
      ...current,
      ...initialFields(collectionFields, undefined, workspace.timezone, lineSequence + '.'),
    }));
    setLineSequence(lineSequence + 1);
  }

  function renderField(spec: FieldSpec, prefix = '') {
    const selectedKind = values.kind || values.type;
    const categoryField = (spec.resource === '/categories' || spec.resource === '/financial-categories') && !spec.params && selectedKind;
    const field = categoryField ? { ...spec, params: { kind: selectedKind } } : spec;
    const key = prefix + spec.key;
    return (
      <ResourceField
        key={key}
        spec={field}
        prefix={prefix}
        error={errors[key]}
        value={values[key]}
        onChange={(value) => {
          setValue(key, value);
          if (spec.key === 'type' && path === '/transactions') setValue('categoryId', '');
          if (spec.key === 'kind' && path === '/categories') setValue('parentId', '');
        }}
      />
    );
  }

  const appearanceFields = fields.filter((field) => field.type === 'icon' || field.type === 'color');
  const bodyFields = fields.filter((field) => field.type !== 'icon' && field.type !== 'color');
  const preview = collection === 'items' ? salePreview(lines, values) : undefined;
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={title}
      icon={values.icon ? <PickerIcon value={values.icon} /> : (path === '/categories' || path.startsWith('/categories/')) ? <Tag /> : undefined}
      iconColor={values.color}
      headerActions={appearanceFields.length > 0 && appearanceFields.map((field) => {
        const Picker = field.type === 'icon' ? IconPicker : ColorPicker;
        return <Picker key={field.key} iconOnly disabled={busy} allowClear
          value={values[field.key] ?? ''} onValueChange={(value) => setValue(field.key, value)} />;
      })}
      description={
        description ??
        (destructive
          ? 'Confira os dados antes de confirmar esta operação.'
          : 'Preencha os campos abaixo para salvar o registro.')
      }
      busy={busy}
      composed
    >
      <form ref={formRef} className="contents" onSubmit={submit} noValidate>
        <DialogBody className="grid gap-5">
          <div className="form-grid grid grid-cols-1 gap-4 sm:grid-cols-2">
            {bodyFields.map((field) => renderField(field))}
            {appearanceFields.map((field) => errors[field.key] && (
              <p key={field.key} role="alert" className="col-span-full text-sm text-danger">
                {field.label} · {errors[field.key]}
              </p>
            ))}
          </div>
          {collection && (
            <>
              {lines.map((index, position) => (
                <fieldset
                  className="line-editor min-w-0 rounded-xl border border-border p-4 [&_legend]:px-2 [&_legend]:text-xs [&_legend]:text-muted-foreground [&_button]:mt-2"
                  key={index}
                >
                  <legend>
                    {collection === 'items' ? 'Item' : 'Categoria'} {position + 1}
                  </legend>
                  <div className="form-grid grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {collectionFields.map((field) => renderField(field, index + '.'))}
                  </div>
                  <Button
                    type="button"
                    size="small"
                    variant="outline"
                    disabled={lines.length < 2}
                    onClick={() => setLines(lines.filter((item) => item !== index))}
                  >
                    <Trash2 size={15} /> Remover
                  </Button>
                </fieldset>
              ))}
              <Button
                type="button"
                variant="outline"
                size="small"
                disabled={lines.length >= 100}
                onClick={addLine}
              >
                <Plus size={16} />{' '}
                {collection === 'items' ? 'Adicionar item' : 'Adicionar categoria'}
              </Button>
            </>
          )}
          {preview && (
            <p className="muted text-muted-foreground">
              Prévia do total: <strong>{money(preview, workspace.currency)}</strong>. O valor final
              será confirmado ao salvar.
            </p>
          )}
          {error && (
            <p
              className="inline-error rounded-lg border border-danger/30 bg-danger-surface px-3 py-2 text-sm text-danger"
              role="alert"
            >
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"

              disabled={busy}
            >
              Cancelar
            </Button>
          </DialogClose>
          <Button variant={destructive ? 'danger' : 'primary'} disabled={busy}>
            {busy ? 'Aguarde…' : submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
