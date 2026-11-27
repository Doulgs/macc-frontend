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
      className={cn('min-w-0 overflow-x-auto px-4 sm:px-6', className)}
      {...props}
    />
  );
});
