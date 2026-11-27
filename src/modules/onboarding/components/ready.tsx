'use client';
import { Check } from 'lucide-react';

export function Ready() {
  return (
    <span className="badge inline-flex min-h-6 w-max items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs leading-4 font-medium text-muted-foreground badge-good bg-success-surface text-success">
      <Check size={14} aria-hidden /> Concluído
    </span>
  );
}
