'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { CardContext } from './card-context';
export function CardRoot({
  variant = 'chart',
  featured = false,
  className,
  ...props
}: ComponentPropsWithoutRef<'section'> & {
  variant?: 'metric' | 'chart';
  featured?: boolean;
}) {
  return (
    <CardContext.Provider value={{ variant, featured }}>
      <section
        className={cn('layered-card isolate flex min-w-0 flex-col text-foreground', className)}
        data-variant={variant}
        data-featured={featured}
        {...props}
      />
    </CardContext.Provider>
  );
}
