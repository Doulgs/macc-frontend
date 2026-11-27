'use client';
import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ModalProvider } from '@/components/ui/dialog';
export function UIProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ModalProvider>{children}</ModalProvider>
    </MotionConfig>
  );
}
