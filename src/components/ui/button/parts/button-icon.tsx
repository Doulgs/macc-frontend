import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonIcon({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center [&>svg]:size-4', className)}
      {...props}
    />
  );
}
