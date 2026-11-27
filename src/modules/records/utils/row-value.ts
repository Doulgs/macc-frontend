import type { ApiRow } from '@/api';

export function rowValue(row: ApiRow, key: string, aliases: string[] = []): unknown {
  return [key, ...aliases]
    .map((field) => row[field])
    .find((value) => value !== undefined && value !== null && value !== '');
}
