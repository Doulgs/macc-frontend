'use client';
import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { useInputControllerContext } from '../core/input-context';
export function RequiredMark() {
  return <span aria-hidden="true" className="ml-1 text-danger">*</span>;
}

export function InputLabel({ className, children, ...props }: ComponentPropsWithoutRef<'label'>) {
  const ctx = useInputControllerContext();
  return (
    <label
      id={ctx.labelId}
      htmlFor={ctx.id}
      className={cn(
        'text-sm leading-5 font-medium text-foreground group-data-[modal=true]/modal:text-xs group-data-[modal=true]/modal:font-semibold group-data-[modal=true]/modal:tracking-wide group-data-[modal=true]/modal:text-muted-foreground group-data-[modal=true]/modal:uppercase',
        className,
      )}
      {...props}
    >
      {children}
      {ctx.required && <RequiredMark />}
    </label>
  );
}
