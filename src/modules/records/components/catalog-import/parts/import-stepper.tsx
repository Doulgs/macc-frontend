'use client';

import { Check } from 'lucide-react';
import { cn } from '@/utils';

export function ImportStepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol aria-label="Etapas da importação" className="flex min-w-0 items-center gap-2 overflow-x-auto px-5 py-3 sm:px-6">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="flex shrink-0 items-center gap-2" aria-current={active ? 'step' : undefined}>
            {index > 0 && <span aria-hidden="true" className={cn('h-px w-6 sm:w-10', done || active ? 'bg-primary' : 'bg-border')} />}
            <span className={cn('grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums transition-colors',
              done ? 'bg-primary text-primary-foreground' : active ? 'bg-primary/15 text-primary ring-2 ring-primary' : 'bg-surface-subtle text-muted-foreground')}>
              {done ? <Check size={13} aria-hidden="true" /> : index + 1}
            </span>
            <span className={cn('text-xs', active ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
