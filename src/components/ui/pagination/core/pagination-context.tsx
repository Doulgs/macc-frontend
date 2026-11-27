'use client';
import { createContext, useContext } from 'react';
import type { PaginationContextValue } from './pagination-types';
export const PaginationContext = createContext<PaginationContextValue | null>(null);
export function usePaginationContext() {
  const context = useContext(PaginationContext);
  if (!context) throw new Error('Pagination slots require Pagination.Root.');
  return context;
}
