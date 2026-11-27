'use client';
import { createContext, useContext } from 'react';
export const CardContext = createContext<{
  variant: 'metric' | 'chart';
  featured: boolean;
}>({ variant: 'chart', featured: false });
export function useCardContext() {
  return useContext(CardContext);
}
