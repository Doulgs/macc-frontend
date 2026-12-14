'use client';
import { saveRecord } from '../services/records.service';
import { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Tabs } from 'radix-ui';
import { toast } from 'sonner';
import { IconPicker, PickerIcon } from '@/components/ui/icon-picker';
import { ColorPicker } from '@/components/ui/color-picker';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { api, workspaceHeaders, errorFields, errorMessage, type ApiRow } from '@/api';
import Decimal from 'decimal.js';
import { currentMonth, decimalInput, money } from '@/utils';
import { useRefreshWorkspace, useWorkspace } from '@/contexts/workspace';
import { budgetLineFields, saleItemFields } from '../constants/resource-definitions.constants';
import { type FieldSpec } from '../types/resource-definitions.types';

import { type ResourceFormProps, type Payload } from '../types/resource-form.types';
import { initialFields } from '../utils/initial-fields';
import { updateCatalogPrice } from '../utils/update-catalog-price';
import { parseFields } from '../utils/parse-fields';
import { ResourceField } from './resource-field';
import { salePreview } from '../utils/sale-preview';
import { catalogItemTabs, catalogTabFor } from '../constants/catalog-item-layout.constants';
import { CatalogItemTabList, CatalogItemTabPanels } from './catalog-item-tabs';
import { CatalogItemImage, type PendingImage } from './catalog-item-image';
import { imagePayload } from '../utils/resize-image';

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
  const catalogEdit = /^\/catalog-items(\/[^/]+)?$/.test(path);
  const [activeTab, setActiveTab] = useState<string>(catalogItemTabs[0].id);
  const [pendingImage, setPendingImage] = useState<PendingImage>();
  const focusError = (invalid: Record<string, string>) => {
    const field = fields.find(({ key, type, hidden }) => key in invalid && !hidden && type !== 'icon' && type !== 'color');
    if (catalogEdit && field) setActiveTab(catalogTabFor(field.key));
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
    );
  };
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
    setValues((current) => {
      const next = { ...current, [key]: value };
      return catalogEdit ? updateCatalogPrice(next, key) : next;
    });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const validation: Record<string, string> = {};
    const payload: Payload = parseFields(fields, values, '', validation);
    if (method === 'patch') {
      for (const field of fields) {
        if (field.type === 'icon' || field.type === 'color') {
          payload[field.key] = values[field.key]?.trim() ?? '';
        }
      }
    }
    if (method === 'patch' && /^\/customers\/[^/]+\/profile\//.test(path)) {
      for (const field of fields) {
        if (!(field.key in payload) && !values[field.key]?.trim()) payload[field.key] = null;
      }
    }
    if (collection) {
      payload[collection] = lines.map((index) => {
        const prefix = index + '.';
        const item = parseFields(collectionFields, values, prefix, validation);
        const legacyCategory = existingItems[index]?.categoryId;
        if (collection === 'lines' && typeof legacyCategory === 'string') item.categoryId = legacyCategory;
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
      focusError(validation);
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
      const imageSaved = catalogEdit && pendingImage && data?.id ? await saveImage(data.id, pendingImage) : true;
      await refresh();
      if (imageSaved) toast.success('Operação concluída.');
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
      focusError(invalid);
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  /** Sends the picture after the item exists; the item stays saved when this fails. */
  async function saveImage(id: string, image: PendingImage) {
    const config = { headers: workspaceHeaders(workspace.id) };
    try {
      if ('remove' in image) await api.delete('/catalog-items/' + id + '/image', config);
      else await api.put('/catalog-items/' + id + '/image', { data: imagePayload(image.dataUrl) }, config);
      return true;
    } catch (failure) {
      toast.error('Item salvo, mas a imagem não foi atualizada: ' + errorMessage(failure));
      return false;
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

  const marginInput = catalogEdit ? decimalInput(values.marginPercent ?? '') : null;
  const negativeMargin = marginInput !== null && new Decimal(marginInput).lt(0);

  function renderField(spec: FieldSpec, prefix = '') {
    const key = prefix + spec.key;
    return (
      <ResourceField
        key={key}
        spec={spec}
        prefix={prefix}
        error={errors[key]}
        value={values[key]}
        onChange={(value) => setValue(key, value)}
        tone={key === 'basePrice' && negativeMargin ? 'danger' : undefined}
      />
    );
  }

  const appearanceFields = fields.filter((field) => field.type === 'icon' || field.type === 'color');
  const bodyFields = fields.filter((field) => !field.hidden && field.type !== 'icon' && field.type !== 'color');
  const preview = collection === 'items' ? salePreview(lines, values) : undefined;
  const form = (
    <form ref={formRef} className="contents" onSubmit={submit} noValidate>
      {catalogEdit && <CatalogItemTabList />}
      <DialogBody className={catalogEdit ? 'grid min-h-[min(20rem,45dvh)] content-start gap-5 bg-background' : 'grid gap-5'}>
        {catalogEdit ? (
          <CatalogItemTabPanels
            fields={bodyFields}
            values={values}
            renderField={(field) => renderField(field)}
            media={
              <CatalogItemImage
                itemId={typeof row?.id === 'string' ? row.id : undefined}
                imageKey={typeof row?.imageKey === 'string' ? row.imageKey : undefined}
                pending={pendingImage}
                disabled={busy}
                onChange={setPendingImage}
              />
            }
          />
        ) : (
          <div className="form-grid grid grid-cols-1 gap-4 sm:grid-cols-2">
            {bodyFields.map((field) => renderField(field))}
          </div>
        )}
          {appearanceFields.map((field) => errors[field.key] && (
            <p key={field.key} role="alert" className="col-span-full text-sm text-danger">
              {field.label} · {errors[field.key]}
            </p>
          ))}
        {collection && (
          <>
            {lines.map((index, position) => (
              <fieldset
                className="line-editor min-w-0 rounded-xl border border-border p-4 [&_legend]:px-2 [&_legend]:text-xs [&_legend]:text-muted-foreground [&_button]:mt-2"
                key={index}
              >
                <legend>
                  {collection === 'items' ? 'Item ' + (position + 1) : String(existingItems[index]?.categoryName ?? 'Despesas sem categoria')}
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
              disabled={lines.length >= 100 || (collection === 'lines' &&
                lines.some((index) => !existingItems[index]?.categoryId))}
              onClick={addLine}
            >
              <Plus size={16} />{' '}
              {collection === 'items' ? 'Adicionar item' : 'Adicionar limite sem categoria'}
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
        {catalogEdit && (
          <span className="mr-auto text-xs text-muted-foreground">
            Etapa {catalogItemTabs.findIndex(({ id }) => id === activeTab) + 1} de {catalogItemTabs.length}
          </span>
        )}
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
  );
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={title}
      icon={values.icon ? <PickerIcon value={values.icon} /> : undefined}
      iconColor={values.color}
      headerActions={!catalogEdit && appearanceFields.length > 0 && appearanceFields.map((field) => {
        const Picker = field.type === 'icon' ? IconPicker : ColorPicker;
        return <Picker key={field.key} iconOnly live disabled={busy} allowClear
          value={values[field.key] ?? ''} onValueChange={(value) => setValue(field.key, value)} />;
      })}
      compactDescription={catalogEdit}
      description={
        description ??
        (destructive
          ? 'Confira os dados antes de confirmar esta operação.'
          : 'Preencha os campos abaixo para salvar o registro.')
      }
      busy={busy}
      size={catalogEdit ? 'xl' : undefined}
      composed
    >
      {catalogEdit ? (
        <Tabs.Root className="contents" value={activeTab} onValueChange={setActiveTab}>
          {form}
        </Tabs.Root>
      ) : form}
    </Dialog>
  );
}
