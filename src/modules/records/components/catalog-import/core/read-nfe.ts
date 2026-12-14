import Decimal from 'decimal.js';
import { newKey, onlyDigits, roundDecimal, toDecimal } from './import-values';
import type { ImportItem, NfeSource, SupplierDraft } from './catalog-import.types';

export class NfeReadError extends Error {}

// Elements are matched by local name, so the NF-e namespace and the nfeProc wrapper do not matter.
const children = (parent: Element | undefined, name: string) =>
  parent ? Array.from(parent.children).filter((element) => element.localName === name) : [];
const child = (parent: Element | undefined, name: string) => children(parent, name)[0];
const firstChild = (parent: Element | undefined) => parent?.children[0];
const text = (parent: Element | undefined, ...path: string[]) => {
  let current = parent;
  for (const name of path) current = child(current, name);
  return current?.textContent?.trim() ?? '';
};
const find = (root: Document | Element, name: string) => Array.from(root.getElementsByTagNameNS('*', name));

const perUnit = (value: string, quantity: Decimal) =>
  value && !quantity.isZero() ? roundDecimal(new Decimal(toDecimal(value) || 0).div(quantity), 4) : '0';

/** Reads an NF-e (model 55) XML: issuer as supplier, items with purchase and tax data. */
export function readNfe(xml: string, fileName: string): NfeSource {
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  if (document.getElementsByTagName('parsererror').length) throw new NfeReadError('O arquivo não é um XML válido.');
  const info = find(document, 'infNFe')[0];
  if (!info) throw new NfeReadError('O XML não é uma NF-e (tag infNFe ausente).');

  const issuer = child(info, 'emit');
  const address = child(issuer, 'enderEmit');
  const cnpj = onlyDigits(text(issuer, 'CNPJ'));
  const supplier: SupplierDraft = {
    name: text(issuer, 'xNome'),
    tradeName: text(issuer, 'xFant'),
    documentType: cnpj ? 'CNPJ' : text(issuer, 'CPF') ? 'CPF' : '',
    documentNumber: cnpj || onlyDigits(text(issuer, 'CPF')),
    stateRegistration: text(issuer, 'IE'),
    email: '',
    phone: text(address, 'fone'),
    zipCode: text(address, 'CEP'),
    street: text(address, 'xLgr'),
    number: text(address, 'nro'),
    complement: text(address, 'xCpl'),
    neighborhood: text(address, 'xBairro'),
    city: text(address, 'xMun'),
    state: text(address, 'UF'),
  };

  const items: ImportItem[] = children(info, 'det').map((detail) => {
    const product = child(detail, 'prod');
    const taxes = child(detail, 'imposto');
    const icms = firstChild(child(taxes, 'ICMS'));
    const ipi = child(child(taxes, 'IPI'), 'IPITrib');
    const pis = firstChild(child(taxes, 'PIS'));
    const cofins = firstChild(child(taxes, 'COFINS'));
    const quantity = new Decimal(toDecimal(text(product, 'qCom')) || 0);
    const barcode = onlyDigits(text(product, 'cEAN'));
    const unitPrice = toDecimal(text(product, 'vUnCom')) || '0';
    const freight = ['vFrete', 'vSeg', 'vOutro']
      .reduce((sum, name) => sum.plus(toDecimal(text(product, name)) || 0), new Decimal(0));
    return {
      key: newKey(),
      selected: true,
      name: text(product, 'xProd'),
      kind: 'PRODUCT',
      sku: '',
      unit: text(product, 'uCom').toUpperCase(),
      barcode: /^\d{8,14}$/.test(barcode) ? barcode : '',
      supplierCode: text(product, 'cProd'),
      costPrice: unitPrice,
      marginPercent: '',
      basePrice: '',
      ncm: onlyDigits(text(product, 'NCM')).replace(/^0{8}$/, ''),
      cest: onlyDigits(text(product, 'CEST')),
      cfop: onlyDigits(text(product, 'CFOP')),
      origin: text(icms, 'orig'),
      icmsRate: toDecimal(text(icms, 'pICMS')) || '',
      ipiRate: toDecimal(text(ipi, 'pIPI')) || '',
      pisRate: toDecimal(text(pis, 'pPIS')) || '',
      cofinsRate: toDecimal(text(cofins, 'pCOFINS')) || '',
      issRate: '',
      quantity: quantity.toFixed(),
      invoiceUnitPrice: unitPrice,
      extras: {
        discount: perUnit(text(product, 'vDesc'), quantity),
        freight: perUnit(freight.toFixed(), quantity),
        ipi: perUnit(text(ipi, 'vIPI'), quantity),
        stTax: perUnit(text(icms, 'vICMSST'), quantity),
      },
    };
  });
  if (!items.length) throw new NfeReadError('A NF-e não possui itens.');

  const identification = child(info, 'ide');
  return {
    type: 'nfe',
    fileName,
    supplier,
    items,
    invoice: {
      number: text(identification, 'nNF'),
      series: text(identification, 'serie'),
      issuedAt: (text(identification, 'dhEmi') || text(identification, 'dEmi')).slice(0, 10),
      total: toDecimal(text(child(info, 'total'), 'ICMSTot', 'vNF')) || '',
      accessKey: (info.getAttribute('Id') ?? '').replace(/^NFe/, ''),
    },
  };
}
