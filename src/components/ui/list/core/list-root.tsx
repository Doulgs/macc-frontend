'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
export type ListSlotProps = ComponentPropsWithoutRef<'div'> & { asChild?: boolean };
export const ListRoot = forwardRef<HTMLDivElement, ListSlotProps>(function ListRoot(
  { asChild, className, ...props },
  ref,
) {
  const Component = asChild ? Slot.Root : 'div';
  return (
    <Component
      ref={ref}
      data-slot="list"
      className={cn(
        'flex min-h-0 min-w-0 flex-col overflow-hidden rounded-3xl bg-card text-foreground',
        className,
      )}
      {...props}
    />
  );
});
