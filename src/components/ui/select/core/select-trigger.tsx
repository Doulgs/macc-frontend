'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Select } from 'radix-ui';
import { ChevronDown, X } from 'lucide-react';
import { cn } from '@/utils';
import { useSelectContext } from './select-context';
import { selectTriggerClass } from './select-styles';
export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Select.Trigger>
>(function SelectTrigger({ className, children, ...props }, ref) {
  const { trigger, options, selected, placeholder, clear, badge } = useSelectContext();
  const current = options.find((option) => option.value === selected);
  const label = current?.selectedLabel ?? current?.label;
  const button = (
    <Select.Trigger
      ref={ref}
      {...trigger}
      {...props}
      className={cn(selectTriggerClass, trigger.className, className, clear && '[&>span:first-child]:mr-7')}
    >
      {children ?? (
        <>
          <Select.Value placeholder={placeholder}>
            {label === undefined ? (
              placeholder
            ) : badge ? (
              <span className="inline-flex max-w-full min-h-6 items-center truncate rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs leading-4 font-semibold text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]">
                {label}
              </span>
            ) : (
              label
            )}
          </Select.Value>
          <Select.Icon asChild>
            <ChevronDown size={16} aria-hidden="true" />
          </Select.Icon>
        </>
      )}
    </Select.Trigger>
  );
  return (
    <div className="relative min-w-0">
      {button}
      {clear && <button
        type="button"
        aria-label="Limpar seleção"
        className="absolute inset-y-0 right-8 my-auto grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        onClick={(event) => {
          const triggerButton = event.currentTarget.previousElementSibling;
          if (triggerButton instanceof HTMLButtonElement) triggerButton.focus();
          clear();
        }}
      >
        <X size={14} aria-hidden="true" />
      </button>}
    </div>
  );
});
