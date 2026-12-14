export type CatalogKind = 'PRODUCT' | 'SERVICE';

/** Editable fields of one imported item. Numbers are decimal strings with a dot ("1234.5"), or empty. */
export type ImportItemValues = {
  name: string;
  kind: CatalogKind;
  sku: string;
  unit: string;
  barcode: string;
  supplierCode: string;
  costPrice: string;
  marginPercent: string;
  basePrice: string;
  ncm: string;
  cest: string;
  cfop: string;
  origin: string;
  icmsRate: string;
  ipiRate: string;
  pisRate: string;
  cofinsRate: string;
  issRate: string;
};

export type ImportItemField = keyof ImportItemValues;

/** NF-e amounts per unit that may be added to the cost. */
export type CostExtras = { discount: string; freight: string; ipi: string; stTax: string };

export type ImportItem = ImportItemValues & {
  key: string;
  selected: boolean;
  /** Purchase quantity, only for NF-e items. */
  quantity?: string;
  /** Unit price on the invoice, before extras. */
  invoiceUnitPrice?: string;
  extras?: CostExtras;
  /** True after the user typed a sale price, so later margin changes do not overwrite it. */
  manualPrice?: boolean;
};

export type SupplierDraft = {
  name: string;
  tradeName: string;
  documentType: '' | 'CNPJ' | 'CPF';
  documentNumber: string;
  stateRegistration: string;
  email: string;
  phone: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

export type InvoiceSummary = { number: string; series: string; issuedAt: string; total: string; accessKey: string };

export type SheetSource = { type: 'sheet'; fileName: string; headers: string[]; rows: string[][] };
export type NfeSource = {
  type: 'nfe';
  fileName: string;
  supplier: SupplierDraft;
  invoice: InvoiceSummary;
  items: ImportItem[];
};
export type ImportSource = SheetSource | NfeSource;

/** How the supplier of the imported items is chosen. */
export type SupplierChoice =
  | { mode: 'none' }
  | { mode: 'existing'; id: string }
  | { mode: 'new'; draft: SupplierDraft };

export type PricingMethod = 'markup' | 'margin';

export type ExistingPolicy = 'UPDATE' | 'SKIP';

export type PreviewAction = 'CREATE' | 'UPDATE';
