'use client';
import { useInputControllerContext } from '../core/input-context';
export function InputCounter({ maxLength }: { maxLength?: number }) {
  const { value = '' } = useInputControllerContext();
  return (
    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
      {value.length}
      {maxLength !== undefined ? '/' + maxLength : ''}
    </span>
  );
}
