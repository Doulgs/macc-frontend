import { newKey, onlyDigits, toDecimal } from './import-values';
import type { CatalogKind, ImportItem, ImportItemField, SheetSource } from './catalog-import.types';

type MappedField = { field: ImportItemField; label: string; required?: boolean; aliases: string[] };

/** Catalog fields a spreadsheet column can feed, with header names recognized automatically. */
export const mappedFields: MappedField[] = [
  { field: 'name', label: 'Nome', required: true, aliases: ['nome', 'descricao', 'produto', 'servico', 'item', 'xprod'] },
  { field: 'kind', label: 'Tipo', aliases: ['tipo', 'categoria tipo', 'natureza'] },
  { field: 'sku', label: 'SKU', aliases: ['sku', 'codigo', 'codigo interno', 'referencia', 'ref'] },
  { field: 'unit', label: 'Unidade', aliases: ['unidade', 'un', 'und', 'unid', 'ucom'] },
  { field: 'barcode', label: 'Código de barras', aliases: ['codigo de barras', 'ean', 'gtin', 'cean', 'barras'] },
  { field: 'supplierCode', label: 'Código no fornecedor', aliases: ['codigo no fornecedor', 'codigo fornecedor', 'cprod', 'cod fornecedor'] },
  { field: 'costPrice', label: 'Custo', aliases: ['custo', 'preco de custo', 'valor de custo', 'custo unitario', 'vuncom'] },
  { field: 'marginPercent', label: 'Margem (%)', aliases: ['margem', 'margem %', 'markup', 'margem (%)'] },
  { field: 'basePrice', label: 'Preço de venda', aliases: ['preco de venda', 'preco', 'valor', 'preco venda', 'valor de venda', 'preco base'] },
  { field: 'ncm', label: 'NCM', aliases: ['ncm'] },
  { field: 'cest', label: 'CEST', aliases: ['cest'] },
  { field: 'cfop', label: 'CFOP', aliases: ['cfop'] },
  { field: 'origin', label: 'Origem', aliases: ['origem', 'orig'] },
  { field: 'icmsRate', label: 'ICMS (%)', aliases: ['icms', 'aliquota icms', 'icms (%)', 'picms'] },
  { field: 'ipiRate', label: 'IPI (%)', aliases: ['ipi', 'aliquota ipi', 'ipi (%)', 'pipi'] },
  { field: 'pisRate', label: 'PIS (%)', aliases: ['pis', 'aliquota pis', 'pis (%)', 'ppis'] },
  { field: 'cofinsRate', label: 'COFINS (%)', aliases: ['cofins', 'aliquota cofins', 'cofins (%)', 'pcofins'] },
  { field: 'issRate', label: 'ISS (%)', aliases: ['iss', 'aliquota iss', 'iss (%)', 'issqn'] },
];

export type ColumnMap = Partial<Record<ImportItemField, number>>;

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[_\-./]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Matches headers to fields by name; each column feeds at most one field. */
export function autoMap(headers: string[]): ColumnMap {
  const map: ColumnMap = {};
  const used = new Set<number>();
  const normalized = headers.map(normalize);
  for (const { field, aliases } of mappedFields) {
    const index = normalized.findIndex((header, position) => !used.has(position)
      && aliases.some((alias) => header === normalize(alias)));
    if (index >= 0) {
      map[field] = index;
      used.add(index);
    }
  }
  return map;
}

function kindOf(value: string, fallback: CatalogKind): CatalogKind {
  const text = normalize(value);
  if (/^(s|serv|servico|service)/.test(text)) return 'SERVICE';
  if (/^(p|prod|produto|product|mercadoria)/.test(text)) return 'PRODUCT';
  return fallback;
}

/** Builds review items from spreadsheet rows. Invalid numbers are kept as typed, so the review shows them. */
export function itemsFromSheet(source: SheetSource, map: ColumnMap, defaultKind: CatalogKind): ImportItem[] {
  return source.rows.map((row) => {
    const value = (field: ImportItemField) => map[field] === undefined ? '' : row[map[field]!] ?? '';
    const decimal = (field: ImportItemField) => {
      const parsed = toDecimal(value(field));
      return parsed === null ? value(field) : parsed;
    };
    const code = (field: ImportItemField) => value(field) ? onlyDigits(value(field)) || value(field) : '';
    return {
      key: newKey(),
      selected: true,
      name: value('name'),
      kind: kindOf(value('kind'), defaultKind),
      sku: value('sku'),
      unit: value('unit').toUpperCase(),
      barcode: code('barcode'),
      supplierCode: value('supplierCode'),
      costPrice: decimal('costPrice'),
      marginPercent: decimal('marginPercent'),
      basePrice: decimal('basePrice'),
      ncm: code('ncm'),
      cest: code('cest'),
      cfop: code('cfop'),
      origin: code('origin'),
      icmsRate: decimal('icmsRate'),
      ipiRate: decimal('ipiRate'),
      pisRate: decimal('pisRate'),
      cofinsRate: decimal('cofinsRate'),
      issRate: decimal('issRate'),
      // A price present in the file is kept instead of being recalculated from the margin.
      manualPrice: !!value('basePrice'),
    };
  });
}
