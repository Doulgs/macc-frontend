'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
export function FeedbackRoot({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn(
        'empty-state flex min-h-44 flex-col items-center justify-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground [&>strong]:font-semibold [&>strong]:text-foreground [&>p]:max-w-[45ch] [&>svg]:mb-1 [&>svg]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}
