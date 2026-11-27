import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonLabel({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span className={cn('min-w-0', className)} {...props} />;
}
