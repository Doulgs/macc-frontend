import type { ApiPage } from '@/types/api';
export function normalizePage<T>(result: ApiPage<T> | T[]): ApiPage<T> {
  return Array.isArray(result)
    ? {
        items: result,
        page: 0,
        size: result.length,
        totalItems: result.length,
        totalPages: result.length ? 1 : 0,
      }
    : result;
}
