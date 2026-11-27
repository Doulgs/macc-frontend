'use client';
import type { ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Dialog as Primitive } from 'radix-ui';
import { useModalContext } from './modal-context';
export function ModalPortal({ children }: { children: ReactNode }) {
  const { open, onExitComplete } = useModalContext();
  return (
    <AnimatePresence propagate onExitComplete={onExitComplete}>
      {open && <Primitive.Portal forceMount>{children}</Primitive.Portal>}
    </AnimatePresence>
  );
}
