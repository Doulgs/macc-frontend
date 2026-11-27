'use client';
import { useId, useRef } from 'react';
import { useControlledValue } from '../../_shared/hooks/use-controlled-value';
export function useInputController({
  id,
  value,
  defaultValue = '',
  onValueChange,
}: {
  id?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  const generated = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useControlledValue({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  return { ...state, id: id ?? generated, inputRef };
}
