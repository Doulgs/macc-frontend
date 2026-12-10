'use client';
import { forwardRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
import type { ListSlotProps } from '../core/list-root';
export const ListBody = forwardRef<HTMLDivElement, ListSlotProps>(function ListBody(
  { asChild, className, ...props },
  ref,
) {
  const Component = asChild ? Slot.Root : 'div';
  return (
    <Component
      ref={ref}
      data-slot="list-body"
      className={cn(
        'min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain px-4 has-[>table]:px-0 sm:px-6 sm:has-[>table]:px-0',
        className,
      )}
      {...props}
    />
  );
});
