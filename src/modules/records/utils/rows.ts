import { type ApiRow } from '@/api';

export function rows(value: unknown): ApiRow[] {
  return Array.isArray(value)
    ? value.filter((row): row is ApiRow => typeof row?.id === 'string')
    : [];
}
