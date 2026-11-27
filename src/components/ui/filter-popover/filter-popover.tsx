'use client';
import { Popover } from 'radix-ui';
import { useControlledValue } from '../_shared/hooks/use-controlled-value';
import { FilterContext } from './core/filter-context';
import type { FilterPopoverProps } from './core/filter-types';
import { FilterTrigger } from './parts/filter-trigger';
import { FilterContent } from './parts/filter-content';
import { FilterHeader } from './parts/filter-header';
import { FilterBody } from './parts/filter-body';
export function FilterPopoverRoot({ children, open, onOpenChange, count = 0 }: FilterPopoverProps) {
  const state = useControlledValue({
    value: open,
    defaultValue: false,
    onChange: onOpenChange,
  });
  return (
    <FilterContext.Provider value={{ open: state.value, setOpen: state.setValue, count }}>
      <Popover.Root open={state.value} onOpenChange={state.setValue}>
        <FilterTrigger />
        <FilterContent>
          <FilterHeader />
          <FilterBody>{children}</FilterBody>
        </FilterContent>
      </Popover.Root>
    </FilterContext.Provider>
  );
}
