import { type ColumnSpec } from '../types/resource-definitions.types';

export const movementColumns: ColumnSpec[] = [
  {
    key: 'effectiveDate',
    label: 'Data',
    type: 'date',
    aliases: ['postingDate', 'createdAt'],
  },
  { key: 'accountName', label: 'Conta' },
  { key: 'kind', label: 'Tipo', type: 'kind' },
  { key: 'amountSigned', label: 'Valor', type: 'money', aliases: ['amount'] },
];

export const paymentColumns: ColumnSpec[] = [
  { key: 'paidAt', label: 'Data', type: 'date', aliases: ['createdAt'] },
  { key: 'amount', label: 'Valor', type: 'money' },
  { key: 'status', label: 'Situação', type: 'status' },
];

export const installmentColumns: ColumnSpec[] = [
  {
    key: 'installmentNumber',
    label: 'Parcela',
    aliases: ['sequence', 'number'],
  },
  { key: 'dueDate', label: 'Vencimento', type: 'date' },
  { key: 'originalAmount', label: 'Valor', type: 'money', aliases: ['amount'] },
  { key: 'outstandingAmount', label: 'Em aberto', type: 'money' },
  { key: 'status', label: 'Situação', type: 'status' },
];

export const saleItemColumns: ColumnSpec[] = [
  { key: 'descriptionSnapshot', label: 'Item', aliases: ['description'] },
  { key: 'quantity', label: 'Quantidade' },
  { key: 'unitPrice', label: 'Preço', type: 'money' },
  { key: 'discountAmount', label: 'Desconto', type: 'money' },
  { key: 'lineTotal', label: 'Total', type: 'money', aliases: ['total'] },
];
