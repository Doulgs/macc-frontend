'use client';
import { forwardRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
import type { ListSlotProps } from '../core/list-root';
export const ListFooter = forwardRef<HTMLDivElement, ListSlotProps>(function ListFooter(
  { asChild, className, ...props },
  ref,
) {
  const Component = asChild ? Slot.Root : 'div';
  return (
    <Component
      ref={ref}
      data-slot="list-footer"
      className={cn(
        'mt-auto flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-4 border-t border-border/50 px-4 py-5 text-sm text-muted-foreground sm:px-6',
        className,
      )}
      {...props}
    />
  );
});
