import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonGroup({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div role="group" className={cn('flex flex-wrap items-center gap-2', className)} {...props} />
  );
}
