'use client';
import { createContext, useContext } from 'react';
import type { ModalContextValue } from './modal-types';
export const ModalContext = createContext<ModalContextValue | null>(null);
export function useModalContextOptional() {
  return useContext(ModalContext);
}
export function useModalContext() {
  const context = useModalContextOptional();
  if (!context) throw new Error('Use os slots dentro de Modal.');
  return context;
}

export function useModalLayer() {
  return useModalContextOptional()?.zIndex ?? 0;
}
