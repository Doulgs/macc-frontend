'use client';
import { Select } from 'radix-ui';
import { optionsFromChildren } from './utils/select-children';
import { encodeSelectValue, decodeSelectValue } from './utils/select-values';
import { useSelectController } from './hooks/use-select-controller';
import { SelectContext } from './core/select-context';
import { SelectTrigger } from './core/select-trigger';
import { SelectContent } from './parts/select-content';
import type { SelectProps } from './core/select-types';
export function SelectRoot({
  children,
  options: suppliedOptions,
  composed = false,
  name,
  value,
  defaultValue,
  disabled,
  required,
  allowClear,
  badge = false,
  onValueChange,
  ...trigger
}: SelectProps) {
  const options = suppliedOptions ?? optionsFromChildren(children);
  const empty = options.find((option) => option.value === '');
  const state = useSelectController({
    value,
    defaultValue,
    options,
    onValueChange,
  });
  return (
    <SelectContext.Provider
      value={{
        options: options.filter((option) => option.value !== ''),
        placeholder: empty?.label ?? 'Selecione',
        clear: !required && !disabled && state.selected && (allowClear ?? (!!empty && !empty.disabled))
          ? () => state.setValue('')
          : undefined,
        badge,
        selected: state.selected,
        open: state.open,
        setOpen: state.setOpen,
        trigger,
      }}
    >
      <Select.Root
        disabled={disabled}
        required={required}
        open={state.open}
        onOpenChange={state.setOpen}
        value={state.selected ? encodeSelectValue(state.selected) : ''}
        onValueChange={(value) => state.setValue(decodeSelectValue(value))}
      >
        {name && !disabled && <input type="hidden" name={name} value={state.selected} />}
        {composed ? (
          children
        ) : (
          <>
            <SelectTrigger />
            <SelectContent />
          </>
        )}
      </Select.Root>
    </SelectContext.Provider>
  );
}
