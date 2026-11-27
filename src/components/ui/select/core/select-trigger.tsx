'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Select } from 'radix-ui';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils';
import { useSelectContext } from './select-context';
import { selectTriggerClass } from './select-styles';
export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Select.Trigger>
>(function SelectTrigger({ className, children, ...props }, ref) {
  const { trigger, options, selected } = useSelectContext();
  return (
    <Select.Trigger
      ref={ref}
      {...trigger}
      {...props}
      className={cn(selectTriggerClass, trigger.className, className)}
    >
      {children ?? (
        <>
          <Select.Value placeholder="Selecione">
            {options.find((option) => option.value === selected)?.label ?? 'Selecione'}
          </Select.Value>
          <Select.Icon asChild>
            <ChevronDown size={16} aria-hidden="true" />
          </Select.Icon>
        </>
      )}
    </Select.Trigger>
  );
});
