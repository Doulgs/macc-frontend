'use client';
import { useId } from 'react';
import { cn } from '../../../utils/index';
import { InputContext } from './core/input-context';
import type { FieldProps } from './core/input-types';
import { InputLabel } from './parts/input-label';
import { InputHelperText } from './parts/input-helper-text';
export function FieldRoot({ label, required, error, hint, children, className }: FieldProps) {
  const id = useId();
  return (
    <InputContext.Provider
      value={{ id, labelId: id + '-label', hintId: id + '-hint', required, error, hint }}
    >
      <div className={cn('field grid min-w-0 gap-2', className)}>
        <InputLabel>{label}</InputLabel>
        {children({
          id,
          'aria-invalid': !!error,
          'aria-required': required || undefined,
          'aria-describedby': error || hint ? id + '-hint' : undefined,
        })}
        <InputHelperText />
      </div>
    </InputContext.Provider>
  );
}
