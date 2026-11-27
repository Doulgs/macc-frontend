import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function ChartDataRoot({ className, ...props }: ComponentPropsWithoutRef<'details'>) {
  return (
    <details
      className={cn(
        'mt-4 min-w-0 border-t border-border pt-3 text-xs text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
