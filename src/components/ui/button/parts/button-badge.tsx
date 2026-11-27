import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonBadge({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      className={cn('rounded-md bg-current/10 px-1.5 py-0.5 text-[11px]', className)}
      {...props}
    />
  );
}
