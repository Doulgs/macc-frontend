'use client';
import { useState } from 'react';
import { useControlledValue } from '../../_shared/hooks/use-controlled-value';
import type { SelectOption } from '../core/select-types';
export function useSelectController({
  value,
  defaultValue,
  options,
  onValueChange,
}: {
  value?: string;
  defaultValue?: string;
  options: SelectOption[];
  onValueChange?: (value: string) => void;
}) {
  const state = useControlledValue<string | undefined>({
    value,
    defaultValue: undefined,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  const [open, setOpen] = useState(false);
  return {
    selected: state.value ?? defaultValue ?? options[0]?.value ?? '',
    setValue: state.setValue,
    open,
    setOpen,
  };
}
