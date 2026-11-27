'use client';
import { forwardRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
import type { ListSlotProps } from '../core/list-root';
export const ListHeader = forwardRef<HTMLDivElement, ListSlotProps>(function ListHeader(
  { asChild, className, ...props },
  ref,
) {
  const Component = asChild ? Slot.Root : 'div';
  return (
    <Component
      ref={ref}
      data-slot="list-header"
      className={cn(
        'flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-4 border-b border-border/50 px-4 py-4 sm:px-6 [&_.search-input]:w-full [&_.search-input]:sm:max-w-md [&_.search-input_input]:rounded-xl [&_.search-input_input]:border-0 [&_.search-input_input]:bg-modal-body [&_.search-input_input]:shadow-none',
        className,
      )}
      {...props}
    />
  );
});
