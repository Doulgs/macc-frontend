'use client';
import type { ReactNode } from 'react';
import { AnimatePresence, useIsPresent } from 'framer-motion';
import { Dialog as Primitive } from 'radix-ui';
import { useModalContext } from './modal-context';
export function ModalPortal({ children }: { children: ReactNode }) {
  const { open, onExitComplete } = useModalContext();
  const parentIsPresent = useIsPresent();
  return (
    <AnimatePresence propagate onExitComplete={onExitComplete}>
      {/* Let AnimatePresence retain the exiting portal when its parent closes. */}
      {open && parentIsPresent && (
        <Primitive.Portal key="modal-portal" forceMount>{children}</Primitive.Portal>
      )}
    </AnimatePresence>
  );
}
