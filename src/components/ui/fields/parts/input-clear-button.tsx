'use client';
import { X } from 'lucide-react';
import { useInputControllerContext } from '../core/input-context';
export function InputClearButton() {
  const ctx = useInputControllerContext();
  if (!ctx.value) return null;
  return (
    <button
      type="button"
      aria-label="Limpar campo"
      className="grid size-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
      onClick={() => {
        ctx.setValue?.('');
        ctx.inputRef?.current?.focus();
      }}
    >
      <X size={15} />
    </button>
  );
}
