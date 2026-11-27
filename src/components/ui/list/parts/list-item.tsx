'use client';
import { forwardRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
import type { ListSlotProps } from '../core/list-root';
export const ListItem = forwardRef<HTMLDivElement, ListSlotProps>(function ListItem(
  { asChild, className, ...props },
  ref,
) {
  const Component = asChild ? Slot.Root : 'div';
  return (
    <Component
      ref={ref}
      data-slot="list-item"
      className={cn(
        'border-t border-border/50 transition-colors hover:bg-surface-subtle focus-within:bg-surface-subtle motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  );
});
