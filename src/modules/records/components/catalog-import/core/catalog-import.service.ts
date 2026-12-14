import { api, workspaceHeaders } from '@/api';
import { isFilled } from './import-values';
import type { ExistingPolicy, ImportItem, PreviewAction, SupplierChoice, SupplierDraft } from './catalog-import.types';

export type ImportRequest = {
  supplierId?: string;
  supplier?: Partial<SupplierDraft>;
  existing: ExistingPolicy;
  items: Record<string, string | undefined>[];
};

export type ImportPreview = { supplierId: string | null; items: { index: number; action: PreviewAction; matchedId: string }[] };
export type ImportResult = {
  supplierId: string | null;
  created: number;
  updated: number;
  skipped: number;
  items: { index: number; id: string; action: 'CREATED' | 'UPDATED' | 'SKIPPED' }[];
};

const optional = (value: string) => (isFilled(value) ? value.trim() : undefined);

export function importRequest(items: ImportItem[], supplier: SupplierChoice, existing: ExistingPolicy): ImportRequest {
  const draft = supplier.mode === 'new'
    ? Object.fromEntries(Object.entries(supplier.draft).map(([key, value]) => [key, optional(value)]))
    : undefined;
  return {
    supplierId: supplier.mode === 'existing' ? supplier.id : undefined,
    supplier: draft,
    existing,
    items: items.map((item) => ({
      name: item.name.trim(),
      kind: item.kind,
      sku: optional(item.sku),
      unit: optional(item.unit),
      barcode: optional(item.barcode),
      supplierCode: supplier.mode === 'none' ? undefined : optional(item.supplierCode),
      costPrice: optional(item.costPrice),
      marginPercent: optional(item.marginPercent),
      basePrice: optional(item.basePrice),
      ncm: item.kind === 'PRODUCT' ? optional(item.ncm) : undefined,
      cest: item.kind === 'PRODUCT' ? optional(item.cest) : undefined,
      cfop: item.kind === 'PRODUCT' ? optional(item.cfop) : undefined,
      origin: item.kind === 'PRODUCT' ? optional(item.origin) : undefined,
      icmsRate: item.kind === 'PRODUCT' ? optional(item.icmsRate) : undefined,
      ipiRate: item.kind === 'PRODUCT' ? optional(item.ipiRate) : undefined,
      pisRate: optional(item.pisRate),
      cofinsRate: optional(item.cofinsRate),
      issRate: item.kind === 'SERVICE' ? optional(item.issRate) : undefined,
    })),
  };
}

export async function previewImport(request: ImportRequest, workspaceId: string) {
  return (await api.post<ImportPreview>('/catalog-items/import/preview', request, { headers: workspaceHeaders(workspaceId) })).data;
}

export async function runImport(request: ImportRequest, workspaceId: string, idempotencyKey: string) {
  return (await api.post<ImportResult>('/catalog-items/import', request, {
    headers: { ...workspaceHeaders(workspaceId), 'Idempotency-Key': idempotencyKey },
  })).data;
}
