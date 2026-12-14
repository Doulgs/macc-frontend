'use client';
import { forwardRef, useContext, useState, type ComponentPropsWithoutRef } from 'react';
import { WorkspaceContext } from '@/contexts/workspace/workspace-context';
import { cn } from '@/utils';
import { decimalDraft, displayMaskedValue, groupDecimalDraft, type InputMask } from '../core/input-mask';
import { inputClassName } from '../core/input-styles';
import { useInputContextOptional } from '../core/input-context';
export const InputField = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<'input'> & { masc?: InputMask }>(
  function InputField({ className, masc, ...props }, ref) {
    const ctx = useInputContextOptional();
    const decimalPlaces = useContext(WorkspaceContext)?.workspace.decimalPlaces ?? 2;
    const [editing, setEditing] = useState(false);
    const value = props.value ?? ctx?.value;
    const masked = masc ? {
      type: 'text',
      inputMode: 'decimal' as const,
      value: value === undefined ? undefined : displayMaskedValue(String(value), masc, editing, decimalPlaces),
      defaultValue: value === undefined && props.defaultValue !== undefined
        ? displayMaskedValue(String(props.defaultValue), masc, true, decimalPlaces)
        : undefined,
      onFocus: (event: React.FocusEvent<HTMLInputElement>) => {
        setEditing(true);
        props.onFocus?.(event);
      },
      onBlur: (event: React.FocusEvent<HTMLInputElement>) => {
        setEditing(false);
        props.onBlur?.(event);
      },
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        const caret = input.selectionStart ?? input.value.length;
        const { data, inputType } = event.nativeEvent as InputEvent;
        const pasted = inputType === 'insertFromPaste';
        // The displayed dots group thousands. A newly typed dot acts as a decimal key.
        const typedDot = data === '.' && input.value[caret - 1] === '.';
        const text = typedDot
          ? input.value.slice(0, caret - 1).replaceAll('.', '') + ',' + input.value.slice(caret).replaceAll('.', '')
          : pasted || (data && data.length > 1) ? input.value : input.value.replaceAll('.', '');
        const draft = decimalDraft(text);
        const formatted = groupDecimalDraft(draft);
        const digitsAfter = input.value.slice(caret).replace(/\D/g, '').length;
        let nextCaret = formatted.length;
        for (let remaining = digitsAfter; nextCaret > 0 && remaining > 0;) {
          if (/\d/.test(formatted[--nextCaret])) remaining--;
        }
        // Keep the callback's value ungrouped so existing decimal parsers remain unambiguous.
        input.value = draft;
        if (props.onChange) props.onChange(event);
        else ctx?.setValue?.(draft);
        input.value = formatted;
        if (document.activeElement === input) input.setSelectionRange(nextCaret, nextCaret);
      },
    } : undefined;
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
            ? 'input min-w-0 w-full flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground/55 focus-visible:outline-none disabled:cursor-not-allowed'
            : inputClassName,
          className,
        )}
        {...props}
        {...masked}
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
