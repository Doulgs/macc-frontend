'use client';
import { usePaginationContext } from '../core/pagination-context';
export function PaginationInfo() {
  const { firstResult, lastResult, count, itemLabel } = usePaginationContext();
  return (
    <span role="status" className="text-center text-xs tabular-nums lg:text-left">
      {firstResult.toLocaleString('pt-BR')}–{lastResult.toLocaleString('pt-BR')} de{' '}
      {count.toLocaleString('pt-BR')} {itemLabel}
    </span>
  );
}
