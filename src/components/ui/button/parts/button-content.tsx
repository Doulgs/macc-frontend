import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonContent({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      className={cn('inline-flex min-w-0 items-center justify-center gap-2', className)}
      {...props}
    />
  );
}
