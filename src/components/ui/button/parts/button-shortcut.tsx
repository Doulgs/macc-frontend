import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonShortcut({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      className={cn('ml-2 rounded border border-current/20 px-1 text-[11px] opacity-70', className)}
      {...props}
    />
  );
}
