'use client';
import { createContext, useContext } from 'react';
import type { SelectContextValue } from './select-types';
export const SelectContext = createContext<SelectContextValue | null>(null);
export function useSelectContext() {
  const value = useContext(SelectContext);
  if (!value) throw new Error('Use os slots dentro de Select.');
  return value;
}
