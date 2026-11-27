import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function InputIcon({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 text-primary [&_svg]:size-5', className)}
      {...props}
    />
  );
}
