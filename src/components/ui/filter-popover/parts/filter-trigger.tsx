'use client';
import { Popover } from 'radix-ui';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '../../button';
import { useFilterContext } from '../core/filter-context';
export function FilterTrigger() {
  const { count } = useFilterContext();
  return (
    <Popover.Trigger asChild>
      <Button type="button" variant="outline">
        <SlidersHorizontal size={16} />
        Filtros
        {count > 0 && (
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] text-accent-foreground">
            {count}
          </span>
        )}
      </Button>
    </Popover.Trigger>
  );
}
