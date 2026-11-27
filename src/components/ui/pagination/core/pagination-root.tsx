'use client';
import { cn } from '@/utils';
import { PaginationContext } from './pagination-context';
import { buildPagination } from '../utils/build-pagination';
import type { PaginationProps } from './pagination-types';
export function PaginationRoot({
  page,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  disabled = false,
  itemLabel = 'registros',
  pageRangeDisplayed = 5,
  className,
  children,
  ...props
}: PaginationProps) {
  const state = buildPagination(totalItems, page, pageSize, pageRangeDisplayed);
  function goToPage(next: number) {
    if (disabled || !Number.isFinite(next)) return;
    const target = Math.max(1, Math.min(state.totalPages, Math.floor(next)));
    if (target !== state.currentPage) onPageChange(target);
  }
  return (
    <PaginationContext.Provider
      value={{ ...state, disabled, itemLabel, goToPage, onPageSizeChange, pageSizeOptions }}
    >
      <div
        className={cn(
          'grid w-full min-w-0 grid-cols-1 items-center gap-4 text-sm text-muted-foreground lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </PaginationContext.Provider>
  );
}
