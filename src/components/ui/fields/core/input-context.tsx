'use client';
import { createContext, useContext } from 'react';
import type { FieldContextValue } from './input-types';
export const InputContext = createContext<FieldContextValue | null>(null);
export function useInputContextOptional() {
  return useContext(InputContext);
}
export function useInputControllerContext() {
  const value = useInputContextOptional();
  if (!value) throw new Error('Use os slots dentro de Field ou InputController.');
  return value;
}
