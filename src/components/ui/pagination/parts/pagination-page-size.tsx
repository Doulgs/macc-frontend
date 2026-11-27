'use client';
import { useId } from 'react';
import { usePaginationContext } from '../core/pagination-context';
export function PaginationPageSize() {
  const id = useId();
  const { pageSize, pageSizeOptions, onPageSizeChange, disabled } = usePaginationContext();
  return (
    <div className="flex items-center justify-center gap-2 text-xs lg:justify-end">
      <label htmlFor={id}>Por página</label>
      {onPageSizeChange ? (
        <select
          id={id}
          value={pageSize}
          disabled={disabled}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="min-h-10 rounded-xl bg-surface-subtle px-3 text-foreground"
        >
          <option hidden value={pageSize}>
            {pageSize}
          </option>
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      ) : (
        <span className="text-foreground">{pageSize}</span>
      )}
    </div>
  );
}
