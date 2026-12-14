import { CircleDollarSign, ClipboardList, ReceiptText } from 'lucide-react';
import type { ApiRow } from '@/api';
import { cfopDescription } from '../utils/cfop-description';
import { unitName } from '../utils/unit-name';

/** Columns a field takes in the 12-column grid of the catalog item form. */
export type CatalogFieldSpan = 2 | 3 | 4 | 5 | 6 | 9 | 10 | 12;

export type CatalogCard = {
  title: string;
  description: string;
  fields: [value: string, date: string];
};

/** Read-only value computed from another field, shown only when the form has that field. */
export type CatalogDerivedField = {
  id: string;
  label: string;
  span: CatalogFieldSpan;
  from: string;
  /** Field it is placed before; without it, it goes after the section fields. */
  before?: string;
  /** Lookup whose rows are passed to `value`, e.g. the unit names. */
  resource?: string;
  value: (source: string | undefined, rows?: ApiRow[]) => string;
};

export type CatalogSection = {
  title: string;
  /** Shows the item picture before the section fields. */
  media?: boolean;
  fields?: [key: string, span: CatalogFieldSpan][];
  derived?: CatalogDerivedField[];
  cards?: CatalogCard[];
};

export type CatalogTab = {
  id: string;
  label: string;
  description: string;
  icon: typeof ClipboardList;
  sections: CatalogSection[];
};

/** Tabs and sections of the catalog item form; fields a kind does not have are skipped. */
export const catalogItemTabs: CatalogTab[] = [
  {
    id: 'general',
    label: 'Cadastro',
    description: 'Identificação e situação',
    icon: ClipboardList,
    sections: [
      {
        title: 'Identificação',
        media: true,
        fields: [
          // Rows 1-2 (identity and references) share the width with the 2-column picture.
          ['sku', 3],
          ['barcode', 4],
          ['status', 3],
          ['originalCode', 3],
          ['supplierCode', 4],
          ['manufacturerCode', 3],
          ['name', 12],
          ['complement', 6],
          ['unit', 3],
        ],
        derived: [
          // Espécie mirrors the chosen unit, e.g. CX shows Caixa.
          {
            id: 'packaging',
            label: 'Espécie',
            span: 3,
            from: 'unit',
            before: 'unit',
            resource: '/catalog-items/units',
            value: (code, rows) => {
              const row = rows?.find((item) => item.id === code);
              return row ? unitName(row) : (code ?? '');
            },
          },
        ],
      },
      {
        title: 'Venda',
        fields: [
          ['costPrice', 3],
          ['costPriceDate', 3],
          ['marginPercent', 3],
          ['basePrice', 3],
        ],
      },
    ],
  },
  {
    id: 'taxes',
    label: 'Fiscal',
    description: 'Códigos e tributos',
    icon: ReceiptText,
    sections: [
      {
        title: 'Classificação fiscal',
        fields: [
          ['origin', 6],
          ['ncm', 3],
          ['cest', 3],
        ],
      },
      {
        title: 'Operação',
        fields: [['cfop', 3]],
        derived: [
          {
            id: 'cfopDescription',
            label: 'Descrição do CFOP',
            span: 9,
            from: 'cfop',
            value: cfopDescription,
          },
        ],
      },
      {
        title: 'Tributos',
        fields: [
          ['ipiRate', 3],
          ['icmsRate', 3],
          ['issRate', 3],
          ['pisRate', 3],
          ['cofinsRate', 3],
        ],
      },
    ],
  },
  {
    id: 'pricing',
    label: 'Preço',
    description: 'Custos, comissão e frete',
    icon: CircleDollarSign,
    sections: [
      {
        title: 'Fornecedor, comissão e frete',
        fields: [
          ['supplierId', 6],
          ['commissionPercent', 3],
          ['freightAmount', 3],
        ],
      },
      {
        title: 'Peso e volume',
        fields: [
          ['grossWeight', 4],
          ['netWeight', 4],
          ['volumeFactor', 4],
        ],
      },
      {
        title: 'Custos',
        cards: [
          {
            title: 'Preço do fornecedor',
            description: 'Valor de tabela do fornecedor',
            fields: ['supplierPrice', 'supplierPriceDate'],
          },
          {
            title: 'Último custo',
            description: 'Custo da última entrada',
            fields: ['costPrice', 'costPriceDate'],
          },
          {
            title: 'Fator',
            description: 'Multiplicador aplicado ao custo',
            fields: ['costFactor', 'costFactorDate'],
          },
        ],
      },
    ],
  },
];

const sectionKeys = (section: CatalogSection) => [
  ...(section.fields ?? []).map(([key]) => key),
  ...(section.cards ?? []).flatMap((card) => card.fields),
];

/** Tab holding a field; fields missing from the layout are shown in the first tab. */
export function catalogTabFor(key: string) {
  return (
    catalogItemTabs.find((tab) =>
      tab.sections.some((section) => sectionKeys(section).includes(key)),
    )?.id ?? catalogItemTabs[0].id
  );
}

export function catalogLayoutKeys() {
  return new Set(catalogItemTabs.flatMap((tab) => tab.sections.flatMap(sectionKeys)));
}
