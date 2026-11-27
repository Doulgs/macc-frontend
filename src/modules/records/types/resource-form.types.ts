import { type ApiRow } from '@/api';
import { type FieldSpec } from './resource-definitions.types';

export type InputValue = string | number;

export type Payload = Record<string, unknown>;

export type ResourceFormProps = {
  title: string;
  description?: string;
  path: string;
  fields: FieldSpec[];
  row?: Payload;
  method?: 'post' | 'patch';
  collection?: 'lines' | 'items';
  destructive?: boolean;
  submitLabel?: string;
  includeVersion?: boolean;
  defaults?: Payload;
  onClose: () => void;
  onSave?: (row?: ApiRow) => void;
};
