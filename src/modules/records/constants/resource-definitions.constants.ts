import { customerPersonTypes } from './customer-profile.constants';
import {
  type ColumnSpec,
  type FieldSpec,
  type ResourceSpec,
} from '../types/resource-definitions.types';

export const options = (values: Record<string, string>) =>
  Object.entries(values).map(([value, label]) => ({ value, label }));

export const activeStatuses = options({ ACTIVE: 'Ativo', ARCHIVED: 'Arquivado' });

export const paymentStatuses = options({
  OPEN: 'Em aberto',
  OVERDUE: 'Vencido',
  PARTIAL: 'Parcial',
  PAID: 'Liquidado',
  CANCELED: 'Cancelado',
});

export const transactionStatuses = options({
  SCHEDULED: 'Agendado',
  CONFIRMED: 'Confirmado',
  REVERSED: 'Estornado',
  CANCELED: 'Cancelado',
});

export const transactionTypes = options({ INCOME: 'Receita', EXPENSE: 'Despesa' });

export const accountTypes = options({
  BANK: 'Conta bancária',
  CHECKING: 'Conta corrente',
  CASH: 'Caixa',
  WALLET: 'Carteira',
  SAVINGS: 'Poupança',
  CREDIT_CARD: 'Cartão de crédito',
  INVESTMENT: 'Investimento',
  OTHER: 'Outra',
});

export const catalogTypes = options({ PRODUCT: 'Produto', SERVICE: 'Serviço' });

export const status: ColumnSpec = { key: 'status', label: 'Situação', type: 'status' };

export const activeStatus: FieldSpec = {
  key: 'status',
  label: 'Situação',
  type: 'select',
  options: activeStatuses,
  default: 'ACTIVE',
};

export const name: FieldSpec = { key: 'name', label: 'Nome', required: true };

export const description: FieldSpec = { key: 'description', label: 'Descrição', required: true };

export const account: FieldSpec = {
  key: 'financialAccountId',
  label: 'Conta financeira',
  type: 'select',
  resource: '/financial-accounts',
  required: true,
};

export const customer: FieldSpec = {
  key: 'customerId',
  label: 'Cliente',
  type: 'select',
  resource: '/customers',
};

export const amount: FieldSpec = { key: 'amount', label: 'Valor', type: 'amount', required: true };

export const date: FieldSpec = {
  key: 'effectiveDate',
  label: 'Data efetiva',
  type: 'date',
  default: 'today',
  required: true,
};

const appearanceFields: FieldSpec[] = [
  { key: 'icon', label: 'Ícone', type: 'icon' },
  { key: 'color', label: 'Cor', type: 'color' },
];

export const accountFields: FieldSpec[] = [
  name,
  ...appearanceFields,
  { key: 'type', label: 'Tipo', type: 'select', options: accountTypes, required: true },
  { key: 'institution', label: 'Banco ou instituição' },
  { key: 'openingDate', label: 'Data de abertura', type: 'date', default: 'today' },
  { key: 'initialBalance', label: 'Saldo inicial', type: 'amount', default: '0', zero: true },
];

export const customerFields: FieldSpec[] = [
  name,
  { key: 'personType', label: 'Tipo de pessoa', type: 'select', options: customerPersonTypes },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'phone', label: 'Telefone' },
  {
    key: 'documentType',
    label: 'Tipo de documento',
    type: 'select',
    options: options({ CPF: 'CPF', CNPJ: 'CNPJ' }),
  },
  { key: 'documentNumber', label: 'CPF/CNPJ' },
  { key: 'address', label: 'Endereço', type: 'textarea', full: true },
];

/** Catalog kind is fixed by each screen (products or services), so the form sends it without showing it. */
export const catalogFields: FieldSpec[] = [
  { key: 'sku', label: 'Código', placeholder: 'Ex.: 000123', max: 60 },
  { ...activeStatus, required: true, badge: true },
  { key: 'name', label: 'Descrição', required: true, placeholder: 'Nome completo do item', max: 160 },
  { key: 'complement', label: 'Complemento', placeholder: 'Informação adicional', max: 160 },
  { key: 'unit', label: 'Unidade', type: 'select', resource: '/catalog-items/units', default: 'UN' },
  ...appearanceFields,
  { key: 'kind', label: 'Tipo', type: 'select', options: catalogTypes, required: true, hidden: true },
];

/** NF-e product origin codes (tag `orig`). */
export const productOrigins = options({
  '0': '0 - Nacional',
  '1': '1 - Estrangeira (importação direta)',
  '2': '2 - Estrangeira (mercado interno)',
  '3': '3 - Nacional, importação entre 40% e 70%',
  '4': '4 - Nacional, processos produtivos básicos',
  '5': '5 - Nacional, importação até 40%',
  '6': '6 - Estrangeira sem similar (importação direta)',
  '7': '7 - Estrangeira sem similar (mercado interno)',
  '8': '8 - Nacional, importação acima de 70%',
});

const rate = (key: string, label: string): FieldSpec => ({
  key, label, type: 'amount', zero: true, max: 100, placeholder: '0,00', suffix: '%', masc: 'decimal',
});
const money = (key: string, label: string, placeholder = '0,00'): FieldSpec => ({
  key, label, type: 'amount', zero: true, placeholder, prefix: 'R$',
});
const decimal = (key: string, label: string, placeholder: string, suffix?: string): FieldSpec => ({
  key, label, type: 'amount', zero: true, placeholder, suffix, masc: 'decimal',
});

const productFields: FieldSpec[] = [
  { key: 'barcode', label: 'Código de barras (GTIN)', placeholder: 'Ex.: 7891234567895', max: 14 },
  decimal('grossWeight', 'Peso bruto', '0,000', 'kg'),
  decimal('netWeight', 'Peso líquido', '0,000', 'kg'),
  decimal('volumeFactor', 'Fator volume', '1,00'),
];

const referenceFields: FieldSpec[] = [
  { key: 'supplierCode', label: 'Cód. fornecedor', max: 60, placeholder: 'Ex.: FOR-1020' },
  { key: 'originalCode', label: 'Cód. original', max: 60, placeholder: 'Ex.: 0986AF1234' },
  { key: 'manufacturerCode', label: 'Cód. do fabricante', max: 60, placeholder: 'Ex.: MF-55021' },
];

const pricingFields: FieldSpec[] = [
  { key: 'supplierId', label: 'Fornecedor', type: 'select', resource: '/suppliers' },
  { ...money('basePrice', 'Preço de venda'), required: true },
  { ...decimal('marginPercent', 'Margem', '0,00', '%'), min: -100, max: 10_000 },
  rate('commissionPercent', 'Comissão'),
  money('freightAmount', 'Frete'),
  money('supplierPrice', 'Preço do fornecedor', '0,0000'),
  { key: 'supplierPriceDate', label: 'Data do preço do fornecedor', type: 'date' },
  money('costPrice', 'Último custo', '0,0000'),
  { key: 'costPriceDate', label: 'Data', type: 'date' },
  decimal('costFactor', 'Fator', '0,0000'),
  { key: 'costFactorDate', label: 'Data do fator', type: 'date' },
];

/** Catalog form per kind: products carry goods data and taxes, services carry ISS. */
export function catalogFieldsFor(kind: 'PRODUCT' | 'SERVICE'): FieldSpec[] {
  return kind === 'PRODUCT' ? [
    ...catalogFields,
    ...productFields,
    ...referenceFields,
    ...pricingFields,
    { key: 'origin', label: 'Origem', type: 'select', options: productOrigins },
    { key: 'ncm', label: 'NCM', placeholder: '0000.00.00', max: 10 },
    { key: 'cest', label: 'CEST', placeholder: '00.000.00', max: 9 },
    { key: 'cfop', label: 'CFOP', placeholder: '0000', max: 4 },
    rate('ipiRate', 'Alíquota IPI'), rate('icmsRate', 'Alíquota ICMS'),
    rate('pisRate', 'Alíquota PIS'), rate('cofinsRate', 'Alíquota COFINS'),
  ] : [
    ...catalogFields,
    ...referenceFields,
    ...pricingFields,
    rate('issRate', 'Alíquota ISS'), rate('pisRate', 'Alíquota PIS'), rate('cofinsRate', 'Alíquota COFINS'),
  ];
}

export const supplierFields: FieldSpec[] = [
  { key: 'name', label: 'Razão social / Nome', required: true },
  { key: 'tradeName', label: 'Nome fantasia' },
  { key: 'documentType', label: 'Documento', type: 'select', options: options({ CNPJ: 'CNPJ', CPF: 'CPF' }) },
  { key: 'documentNumber', label: 'CNPJ / CPF' },
  { key: 'stateRegistration', label: 'Inscrição estadual' },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'phone', label: 'Telefone' },
  { key: 'zipCode', label: 'CEP' },
  { key: 'street', label: 'Logradouro' },
  { key: 'number', label: 'Número' },
  { key: 'complement', label: 'Complemento' },
  { key: 'neighborhood', label: 'Bairro' },
  { key: 'city', label: 'Cidade' },
  { key: 'state', label: 'UF' },
  { key: 'notes', label: 'Observações', type: 'textarea', full: true },
];

// Products and services share the catalog endpoint; each screen lists one kind.
function catalogResource(kind: 'PRODUCT' | 'SERVICE', title: string, createLabel: string, itemLabel: string): ResourceSpec {
  return {
    path: '/catalog-items',
    group: 'Cadastros',
    feature: 'SALES',
    title,
    createLabel,
    read: 'catalog.read',
    write: 'catalog.write',
    fields: catalogFieldsFor(kind),
    editFields: catalogFieldsFor(kind),
    statuses: activeStatuses,
    fixedFilters: { kind },
    columns: kind === 'PRODUCT' ? [
      { key: 'name', label: itemLabel, type: 'catalog-item' },
      { key: 'sku', label: 'Código', align: 'center' },
      { key: 'barcode', label: 'Barra', align: 'center' },
      { key: 'unit', label: 'Unidade', align: 'center' },
      { key: 'costPrice', label: 'Custo', type: 'money', align: 'center' },
      { key: 'basePrice', label: 'Preço', type: 'money', align: 'center' },
      { ...status, align: 'center' },
    ] : [
      { key: 'name', label: itemLabel },
      { key: 'sku', label: 'SKU' },
      { key: 'unit', label: 'Unidade' },
      { key: 'costPrice', label: 'Custo', type: 'money' },
      { key: 'basePrice', label: 'Preço de venda', type: 'money' },
      status,
    ],
  };
}

export const resources: Record<string, ResourceSpec> = {
  accounts: {
    path: '/financial-accounts',
    group: 'Carteira',
    title: 'Contas financeiras',
    createLabel: 'Nova conta',
    detailRoute: '/financeiro/contas',
    read: 'financial.read',
    write: 'financial.write',
    fields: accountFields,
    editFields: [
      name,
      ...appearanceFields,
      { key: 'type', label: 'Tipo', type: 'select', options: accountTypes },
      { key: 'institution', label: 'Banco ou instituição' },
      activeStatus,
    ],
    statuses: activeStatuses,
    columns: [
      { key: 'name', label: 'Conta', type: 'link' },
      { key: 'type', label: 'Tipo', type: 'kind' },
      {
        key: 'balance',
        label: 'Saldo',
        type: 'money',
        aliases: ['currentBalance', 'availableBalance'],
      },
      status,
    ],
  },
  transactions: {
    path: '/transactions',
    group: 'Carteira',
    title: 'Transações',
    createLabel: 'Novo lançamento',
    detailRoute: '/financeiro/transacoes',
    read: 'financial.read',
    write: 'financial.write',
    statuses: transactionStatuses,
    dateFilter: true,
    typeFilter: transactionTypes,
    accountFilter: true,
    fields: [
      {
        key: 'type',
        label: 'Tipo',
        type: 'select',
        options: transactionTypes,
        default: 'EXPENSE',
        required: true,
      },
      date,
      description,
      account,
      amount,
    ],
    columns: [
      { key: 'effectiveDate', label: 'Data', type: 'date' },
      { key: 'description', label: 'Descrição', type: 'link' },
      { key: 'type', label: 'Tipo', type: 'kind' },
      { key: 'financialAccountName', label: 'Conta' },
      { key: 'amount', label: 'Valor', type: 'money' },
      status,
    ],
    actions: [
      {
        command: 'confirm',
        label: 'Confirmar',
        permission: 'transactions.confirm',
        statuses: ['SCHEDULED', 'DRAFT'],
      },
      {
        command: 'cancel',
        label: 'Cancelar',
        permission: 'financial.write',
        statuses: ['SCHEDULED', 'DRAFT'],
        destructive: true,
      },
      {
        command: 'reverse',
        label: 'Estornar',
        permission: 'transactions.reverse',
        statuses: ['CONFIRMED'],
        destructive: true,
        fields: [{ key: 'reason', label: 'Motivo', type: 'textarea' }],
      },
    ],
  },
  payables: obligation(false),
  receivables: obligation(true),
  customers: {
    path: '/customers',
    group: 'Cadastros',
    feature: 'SALES',
    title: 'Clientes',
    createLabel: 'Novo cliente',
    detailRoute: '/clientes',
    read: 'customer.read',
    write: 'customer.write',
    fields: customerFields.map((field) =>
      field.key === 'personType' ? { ...field, required: true } : field),
    editFields: [...customerFields, activeStatus],
    statuses: activeStatuses,
    columns: [
      { key: 'name', label: 'Cliente', type: 'link' },
      { key: 'email', label: 'E-mail' },
      { key: 'phone', label: 'Telefone' },
      status,
    ],
  },
  products: catalogResource('PRODUCT', 'Produtos', 'Novo produto', 'Produto'),
  suppliers: {
    path: '/suppliers',
    group: 'Cadastros',
    feature: 'SALES',
    title: 'Fornecedores',
    createLabel: 'Novo fornecedor',
    read: 'catalog.read',
    write: 'catalog.write',
    fields: supplierFields,
    editFields: [...supplierFields, activeStatus],
    statuses: activeStatuses,
    columns: [
      { key: 'name', label: 'Fornecedor' },
      { key: 'documentNumber', label: 'CNPJ / CPF' },
      { key: 'city', label: 'Cidade' },
      { key: 'phone', label: 'Telefone' },
      status,
    ],
  },
  services: catalogResource('SERVICE', 'Serviços', 'Novo serviço', 'Serviço'),
  budgets: {
    path: '/budgets',
    group: 'Planejamento',
    title: 'Orçamentos',
    createLabel: 'Novo orçamento',
    read: 'budget.read',
    write: 'budget.write',
    detailRoute: '/orcamentos',
    statuses: options({
      DRAFT: 'Rascunho',
      SUBMITTED: 'Em aprovação',
      APPROVED: 'Aprovado',
      REJECTED: 'Rejeitado',
      ACTIVE: 'Ativo',
      CLOSED: 'Encerrado',
      ARCHIVED: 'Arquivado',
    }),
    fields: [
      name,
      { key: 'periodStart', label: 'Início', type: 'date', required: true },
      { key: 'periodEnd', label: 'Fim', type: 'date', required: true },
    ],
    columns: [
      { key: 'name', label: 'Orçamento', type: 'link' },
      { key: 'periodStart', label: 'Início', type: 'date' },
      { key: 'periodEnd', label: 'Fim', type: 'date' },
      status,
    ],
    actions: [
      {
        command: 'submit',
        label: 'Enviar para aprovação',
        permission: 'budget.submit',
        statuses: ['DRAFT', 'REJECTED'],
      },
      {
        command: 'approve',
        label: 'Aprovar',
        permission: 'budget.approve',
        statuses: ['SUBMITTED'],
        fields: [{ key: 'comment', label: 'Comentário', type: 'textarea' }],
      },
      {
        command: 'reject',
        label: 'Rejeitar',
        permission: 'budget.approve',
        statuses: ['SUBMITTED'],
        destructive: true,
        fields: [{ key: 'comment', label: 'Justificativa', type: 'textarea', required: true }],
      },
      {
        command: 'activate',
        label: 'Ativar',
        permission: 'budget.approve',
        statuses: ['APPROVED'],
      },
      { command: 'close', label: 'Encerrar', permission: 'budget.approve', statuses: ['ACTIVE'] },
      {
        command: 'archive',
        label: 'Arquivar',
        permission: 'budget.approve',
        statuses: ['CLOSED', 'REJECTED'],
      },
    ],
  },
  sales: {
    path: '/sales',
    group: 'Carteira',
    feature: 'SALES',
    title: 'Vendas',
    createLabel: 'Nova venda',
    read: 'sales.read',
    write: 'sales.write',
    detailRoute: '/vendas',
    dateFilter: true,
    statuses: options({ DRAFT: 'Rascunho', CONFIRMED: 'Confirmado', CANCELED: 'Cancelado' }),
    fields: [
      { ...customer, required: true },
      {
        key: 'installmentCount',
        label: 'Número de parcelas',
        type: 'number',
        default: 1,
        min: 1,
        max: 36,
        required: true,
      },
      {
        key: 'firstDueDate',
        label: 'Primeiro vencimento',
        type: 'date',
        default: 'today',
        required: true,
      },
      {
        key: 'intervalDays',
        label: 'Intervalo entre parcelas (dias)',
        type: 'number',
        default: 30,
        min: 1,
        max: 365,
      },
      { key: 'taxTotal', label: 'Impostos informativos', type: 'amount', default: 0, zero: true },
    ],
    columns: [
      { key: 'saleNumber', label: 'Venda', type: 'link', aliases: ['code', 'number', 'name'] },
      { key: 'customerName', label: 'Cliente' },
      { key: 'total', label: 'Total', type: 'money' },
      status,
    ],
    actions: [
      {
        command: 'confirm',
        label: 'Confirmar venda',
        permission: 'sales.confirm',
        statuses: ['DRAFT'],
      },
      {
        command: 'cancel',
        label: 'Cancelar venda',
        permission: 'sales.cancel',
        statuses: ['DRAFT', 'CONFIRMED'],
        destructive: true,
      },
    ],
  },
};

export const transferFields: FieldSpec[] = [
  { ...account, key: 'sourceAccountId', label: 'Conta de origem' },
  { ...account, key: 'destinationAccountId', label: 'Conta de destino' },
  amount,
  date,
  { ...description, required: false },
];

export const budgetLineFields: FieldSpec[] = [
  { key: 'limitAmount', label: 'Limite', type: 'amount', required: true },
  {
    key: 'alertPercentage',
    label: 'Alerta (%)',
    type: 'amount',
    masc: 'decimal',
    default: '80',
    zero: true,
    max: 100,
  },
  { key: 'notes', label: 'Observações', type: 'textarea', full: true },
];

export const saleItemFields: FieldSpec[] = [
  { key: 'catalogItemId', label: 'Item do catálogo', type: 'select', resource: '/catalog-items' },
  { ...description, required: false },
  { key: 'quantity', label: 'Quantidade', type: 'amount', masc: 'decimal', default: '1', required: true },
  { key: 'unitPrice', label: 'Preço unitário', type: 'amount', zero: true },
  { key: 'discountAmount', label: 'Desconto', type: 'amount', zero: true },
];

export const labels: Record<string, string> = Object.fromEntries(
  [
    ...activeStatuses,
    ...paymentStatuses,
    ...transactionStatuses,
    ...transactionTypes,
    { value: 'WON', label: 'Ganha' },
    { value: 'LOST', label: 'Perdida' },
    { value: 'GENERAL', label: 'Geral' },
    ...accountTypes,
    ...catalogTypes,
    ...resources.budgets.statuses!,
    { value: 'TRANSFER', label: 'Transferência' },
    { value: 'ADJUSTMENT', label: 'Ajuste' },
    { value: 'PENDING', label: 'Em aberto' },
    { value: 'PAYABLE', label: 'A pagar' },
    { value: 'RECEIVABLE', label: 'A receber' },
  ].map((option) => [option.value, option.label]),
);

function obligation(receive: boolean): ResourceSpec {
  return {
    path: receive ? '/receivables' : '/payables',
    title: receive ? 'Contas a receber' : 'Contas a pagar',
    group: 'Carteira',
    createLabel: receive ? 'Novo recebível' : 'Nova conta a pagar',
    detailRoute: receive ? '/financeiro/a-receber' : '/financeiro/a-pagar',
    read: 'financial.read',
    write: 'financial.write',
    fields: [
      description,
      receive ? customer : { key: 'supplierName', label: 'Fornecedor' },
      { key: 'originalAmount', label: 'Valor original', type: 'amount', required: true },
      { key: 'dueDate', label: 'Vencimento', type: 'date', default: 'today', required: true },
    ],
    statuses: paymentStatuses,
    dateFilter: true,
    columns: [
      { key: 'description', label: 'Descrição', type: 'link' },
      { key: 'dueDate', label: 'Vencimento', type: 'date' },
      { key: 'originalAmount', label: 'Total', type: 'money' },
      { key: 'outstandingAmount', label: 'Em aberto', type: 'money' },
      status,
    ],
    actions: [
      {
        command: 'payments',
        label: receive ? 'Receber' : 'Pagar',
        permission: 'financial.write',
        statuses: ['OPEN', 'OVERDUE', 'PARTIAL', 'PENDING'],
        fields: [
          account,
          amount,
          {
            key: 'paidAt',
            label: receive ? 'Data do recebimento' : 'Data do pagamento',
            type: 'date',
            default: 'today',
            required: true,
          },
        ],
      },
      {
        command: 'cancel',
        label: 'Cancelar',
        permission: 'financial.write',
        statuses: ['OPEN', 'PENDING', 'OVERDUE'],
        destructive: true,
      },
    ],
  };
}
