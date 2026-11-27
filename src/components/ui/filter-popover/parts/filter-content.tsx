'use client';
import type { ReactNode } from 'react';
import { Popover } from 'radix-ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useFilterContext } from '../core/filter-context';
import { useModalLayer } from '@/components/ui/dialog';
import {
  smoothSpring,
  reducedTransition,
  popoverAnimation,
  reducedAnimation,
} from '../../_shared/animation-config';
export function FilterContent({ children }: { children: ReactNode }) {
  const { open } = useFilterContext();
  const modalLayer = useModalLayer();
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <Popover.Portal forceMount>
          <Popover.Content
            forceMount
            asChild
            align="end"
            sideOffset={9}
            collisionPadding={12}
            aria-label="Filtros"
          >
            <motion.div
              className="filter-popover max-h-[var(--radix-popover-content-available-height)] w-[min(375px,calc(100vw-24px))] overflow-y-auto rounded-2xl border border-border bg-popover text-foreground shadow-popover origin-[var(--radix-popover-content-transform-origin)]"
              style={{ zIndex: Math.max(70, modalLayer + 20) }}
              {...(reduce ? reducedAnimation : popoverAnimation)}
              transition={reduce ? reducedTransition : smoothSpring}
            >
              {children}
            </motion.div>
          </Popover.Content>
        </Popover.Portal>
      )}
    </AnimatePresence>
  );
}
