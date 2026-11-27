'use client';
import type { ReactNode } from 'react';
import { Select } from 'radix-ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useSelectContext } from '../core/select-context';
import { selectContentClass } from '../core/select-styles';
import {
  smoothSpring,
  reducedTransition,
  popoverAnimation,
  reducedAnimation,
} from '../../_shared/animation-config';
import { useModalLayer } from '@/components/ui/dialog';
import { SelectItem } from './select-item';
export function SelectContent({ children }: { children?: ReactNode }) {
  const { open, options } = useSelectContext();
  const modalLayer = useModalLayer();
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <Select.Portal forceMount>
          <Select.Content forceMount asChild position="popper" sideOffset={6} collisionPadding={12}>
            <motion.div
              className={selectContentClass}
              style={{ zIndex: Math.max(70, modalLayer + 20) }}
              {...(reduce ? reducedAnimation : popoverAnimation)}
              transition={reduce ? reducedTransition : smoothSpring}
            >
              <Select.ScrollUpButton className="grid min-h-6 place-items-center">
                <ChevronUp size={16} />
              </Select.ScrollUpButton>
              <Select.Viewport className="space-y-0.5">
                {children ?? options.map((option) => <SelectItem key={option.value} {...option} />)}
              </Select.Viewport>
              <Select.ScrollDownButton className="grid min-h-6 place-items-center">
                <ChevronDown size={16} />
              </Select.ScrollDownButton>
            </motion.div>
          </Select.Content>
        </Select.Portal>
      )}
    </AnimatePresence>
  );
}
