'use client';
import { createContext, useContext } from 'react';
import type { ButtonContextValue } from './button-types';
export const ButtonContext = createContext<ButtonContextValue | null>(null);
export function useButtonContext() {
  const context = useContext(ButtonContext);
  if (!context) throw new Error('Use os slots dentro de Button.');
  return context;
}
