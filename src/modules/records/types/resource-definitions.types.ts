import type { InputMask } from '@/components/ui/fields';

export type Option = { value: string; label: string };

export type FieldSpec = {
  key: string;
  label: string;
  type?: 'text' | 'date' | 'amount' | 'number' | 'email' | 'select' | 'textarea' | 'icon' | 'color';
  required?: boolean;
  default?: string | number;
  options?: Option[];
  resource?: string;
  params?: object;
  full?: boolean;
  min?: number;
  max?: number;
  zero?: boolean;
  /** Sent with the payload but not rendered, e.g. the catalog kind fixed by the screen. */
  hidden?: boolean;
  placeholder?: string;
  /** Select fields only: shows the chosen option as a badge. */
  badge?: boolean;
  masc?: InputMask;
  /** Short unit shown inside the input, e.g. `R$` before or `kg` after the value. */
  prefix?: string;
  suffix?: string;
};

export type ColumnSpec = {
  key: string;
  label: string;
  type?: 'money' | 'date' | 'status' | 'link' | 'catalog-item' | 'kind' | 'number';
  aliases?: string[];
  align?: 'center';
};

export type ActionSpec = {
  command: string;
  label: string;
  permission: string;
  statuses?: string[];
  fields?: FieldSpec[];
  destructive?: boolean;
};

export type ResourceSpec = {
  path: string;
  group: string;
  title: string;
  createLabel: string;
  feature?: string;
  read: string;
  write: string;
  fields: FieldSpec[];
  editFields?: FieldSpec[];
  columns: ColumnSpec[];
  detailRoute?: string;
  actions?: ActionSpec[];
  statuses?: Option[];
  dateFilter?: boolean;
  typeFilter?: Option[];
  accountFilter?: boolean;
  /** Filters always applied to the list and used as defaults for new records, e.g. one catalog kind. */
  fixedFilters?: Record<string, string>;
};
