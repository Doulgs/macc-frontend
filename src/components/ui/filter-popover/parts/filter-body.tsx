import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function FilterBody({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('bg-surface-subtle p-4', className)} {...props} />;
}
export function FilterFooter({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-2 border-t border-border bg-card px-4 py-3',
        className,
      )}
      {...props}
    />
  );
}
