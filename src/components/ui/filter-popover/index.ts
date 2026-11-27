'use client';
import { FilterPopoverRoot } from './filter-popover';
import { FilterTrigger } from './parts/filter-trigger';
import { FilterContent } from './parts/filter-content';
import { FilterHeader } from './parts/filter-header';
import { FilterBody, FilterFooter } from './parts/filter-body';
export const FilterPopover = Object.assign(FilterPopoverRoot, {
  Trigger: FilterTrigger,
  Content: FilterContent,
  Header: FilterHeader,
  Body: FilterBody,
  Footer: FilterFooter,
});
export type { FilterPopoverProps } from './core/filter-types';
