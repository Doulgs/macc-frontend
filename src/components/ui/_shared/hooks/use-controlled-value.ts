'use client';
import { useCallback, useState } from 'react';
import { resolveControlledState } from '../utils/resolve-controlled-state';
export function useControlledValue<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const resolved = resolveControlledState(value, internal);
  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return { value: resolved, setValue, isControlled };
}
