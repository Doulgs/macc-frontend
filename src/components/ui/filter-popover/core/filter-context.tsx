'use client';
import { createContext, useContext } from 'react';
import type { FilterContextValue } from './filter-types';
export const FilterContext = createContext<FilterContextValue | null>(null);
export function useFilterContext() {
  const value = useContext(FilterContext);
  if (!value) throw new Error('Use os slots dentro de FilterPopover.');
  return value;
}
