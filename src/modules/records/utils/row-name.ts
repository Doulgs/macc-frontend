import type { ApiRow } from '@/api';
import { rowValue } from './row-value';

export function rowName(row: ApiRow) {
  return String(
    rowValue(row, 'name', ['description', 'customerName', 'code', 'saleNumber']) ??
      row.id.slice(0, 8),
  );
}
