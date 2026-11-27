'use client';
import { Popover } from 'radix-ui';
import { X } from 'lucide-react';
import { Button } from '../../button';
export function FilterHeader() {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
      <strong className="text-sm font-semibold">Filtros</strong>
      <Popover.Close asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 min-h-8"
          aria-label="Fechar filtros"
        >
          <X size={16} />
        </Button>
      </Popover.Close>
    </header>
  );
}
