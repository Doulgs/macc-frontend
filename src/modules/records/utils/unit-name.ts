import type { ApiRow } from '@/api';
import { rowName } from './row-name';

/** Unit name without its code; older APIs sent `UN — Unidade`. */
export function unitName(row: ApiRow) {
  const name = rowName(row);
  const prefix = `${row.id} — `;
  return name.startsWith(prefix) ? name.slice(prefix.length) : name;
}
