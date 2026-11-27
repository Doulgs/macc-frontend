'use client';
import { forwardRef } from 'react';
import { cn } from '@/utils';
import { Input } from '../../fields';
import { SearchIcon } from '../parts/search-icon';
import { useSearchDebounce } from '../hooks/use-search-debounce';
import type { SearchInputProps } from './search-types';
export const SearchRoot = forwardRef<HTMLInputElement, SearchInputProps>(function SearchRoot(
  { className, onChange, onValueChange, debounceMs = 0, onBlur, ...props },
  ref,
) {
  const { emitDebounced, flush } = useSearchDebounce(onValueChange, debounceMs);
  return (
    <div className="search-input relative min-w-0">
      <SearchIcon />
      <Input
        ref={ref}
        {...props}
        className={cn('pl-10', className)}
        type="search"
        onChange={(event) => {
          onChange?.(event);
          emitDebounced(event.target.value);
        }}
        onBlur={(event) => {
          flush();
          onBlur?.(event);
        }}
      />
    </div>
  );
});
