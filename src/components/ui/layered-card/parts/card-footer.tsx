import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function CardFooter({ className, ...props }: ComponentPropsWithoutRef<'footer'>) {
  return (
    <footer
      className={cn(
        'flex items-center justify-end gap-3 border-t border-border px-4 py-3',
        className,
      )}
      {...props}
    />
  );
}
