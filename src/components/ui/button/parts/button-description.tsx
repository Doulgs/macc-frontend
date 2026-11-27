import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ButtonDescription({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span className={cn('block text-xs font-normal opacity-80', className)} {...props} />;
}
