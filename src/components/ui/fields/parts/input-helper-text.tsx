'use client';
import { useInputControllerContext } from '../core/input-context';
export function InputHelperText() {
  const { id, error, hint } = useInputControllerContext();
  if (!error && !hint) return null;
  return (
    <small
      id={id + '-hint'}
      className={
        error ? 'text-xs leading-5 text-danger' : 'text-xs leading-5 text-muted-foreground'
      }
    >
      {error ?? hint}
    </small>
  );
}
