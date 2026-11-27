'use client';
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { gentleSpring, reducedTransition } from '../../_shared/animation-config';
export function ModalTransition({ stepKey, children }: { stepKey: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, x: reduce ? 0 : 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: reduce ? 0 : -10 }}
        transition={reduce ? reducedTransition : gentleSpring}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
export function ModalPresence({ children }: { children: ReactNode }) {
  return <AnimatePresence>{children}</AnimatePresence>;
}
