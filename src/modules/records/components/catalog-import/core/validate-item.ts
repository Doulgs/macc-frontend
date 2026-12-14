import Decimal from 'decimal.js';
import { isFilled, toDecimal } from './import-values';
import type { ImportItem, ImportItemField } from './catalog-import.types';

export type ItemErrors = Partial<Record<ImportItemField, string>>;

const rateFields: ImportItemField[] = ['icmsRate', 'ipiRate', 'pisRate', 'cofinsRate', 'issRate'];

/** Same rules as the API (`CatalogFiscal` and `CatalogImports`), so errors show up before sending. */
export function validateItem(item: ImportItem): ItemErrors {
  const errors: ItemErrors = {};
  if (!item.name.trim()) errors.name = 'Informe o nome.';
  else if (item.name.trim().length > 160) errors.name = 'Máximo de 160 caracteres.';
  if (item.sku.trim().length > 60) errors.sku = 'Máximo de 60 caracteres.';
  if (item.unit.trim().length > 24) errors.unit = 'Máximo de 24 caracteres.';
  const price = toDecimal(item.basePrice);
  if (!isFilled(item.basePrice)) errors.basePrice = 'Informe o preço de venda ou a margem.';
  else if (price === null || new Decimal(price).isNegative()) errors.basePrice = 'Preço inválido.';
  const cost = toDecimal(item.costPrice);
  if (isFilled(item.costPrice) && (cost === null || new Decimal(cost).isNegative())) errors.costPrice = 'Custo inválido.';
  const margin = toDecimal(item.marginPercent);
  if (isFilled(item.marginPercent) && (margin === null || new Decimal(margin).lessThan(-100) || new Decimal(margin).greaterThan(10_000)))
    errors.marginPercent = 'Margem inválida.';
  for (const field of rateFields) {
    const rate = toDecimal(item[field]);
    if (isFilled(item[field]) && (rate === null || new Decimal(rate).isNegative() || new Decimal(rate).greaterThan(100)))
      errors[field] = 'Use de 0 a 100.';
  }
  if (isFilled(item.barcode) && !/^\d{8,14}$/.test(item.barcode)) errors.barcode = 'GTIN com 8 a 14 dígitos.';
  if (isFilled(item.ncm) && !/^\d{8}$/.test(item.ncm)) errors.ncm = 'NCM com 8 dígitos.';
  if (isFilled(item.cest) && !/^\d{7}$/.test(item.cest)) errors.cest = 'CEST com 7 dígitos.';
  if (isFilled(item.cfop) && !/^[1-7]\d{3}$/.test(item.cfop)) errors.cfop = 'CFOP com 4 dígitos.';
  if (isFilled(item.origin) && !/^[0-8]$/.test(item.origin)) errors.origin = 'Origem de 0 a 8.';
  if (item.supplierCode.trim().length > 60) errors.supplierCode = 'Máximo de 60 caracteres.';
  return errors;
}

/** Errors per item key, including SKUs repeated in the file. */
export function validateItems(items: ImportItem[]) {
  const result = new Map<string, ItemErrors>();
  const skus = new Map<string, number>();
  for (const item of items) {
    const sku = item.sku.trim().toLowerCase();
    if (sku) skus.set(sku, (skus.get(sku) ?? 0) + 1);
  }
  for (const item of items) {
    const errors = validateItem(item);
    if (item.sku.trim() && (skus.get(item.sku.trim().toLowerCase()) ?? 0) > 1) errors.sku = 'SKU repetido no arquivo.';
    if (Object.keys(errors).length) result.set(item.key, errors);
  }
  return result;
}
