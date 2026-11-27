'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { inputClassName } from '../core/input-styles';
import { useInputContextOptional } from '../core/input-context';
export const InputField = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'>>(
  function InputField({ className, ...props }, ref) {
    const ctx = useInputContextOptional();
    return (
      <input
        ref={ref ?? ctx?.inputRef}
        {...(ctx?.setValue
          ? {
              value: ctx.value,
              onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                ctx.setValue?.(event.target.value),
            }
          : {})}
        id={ctx?.id}
        aria-invalid={!!ctx?.error || undefined}
        aria-describedby={ctx?.error || ctx?.hint ? ctx.hintId : undefined}
        className={cn(
          ctx?.contained
            ? 'input min-w-0 w-full flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed'
            : inputClassName,
          className,
        )}
        {...props}
      />
    );
  },
);
export const Input = InputField;
export const Textarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<'textarea'>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(inputClassName, 'min-h-24 resize-y', className)}
        {...props}
      />
    );
  },
);
