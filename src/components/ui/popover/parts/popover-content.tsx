'use client';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Popover as Primitive } from 'radix-ui';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/utils';
import { useModalLayer } from '@/components/ui/dialog';
import {
  popoverAnimation,
  reducedAnimation,
  reducedTransition,
  smoothSpring,
} from '../../_shared/animation-config';
export const PopoverContent = forwardRef<
  HTMLDivElement,
  Omit<ComponentPropsWithoutRef<typeof Primitive.Content>, 'asChild'>
>(function PopoverContent(
  { className, children, sideOffset = 8, collisionPadding = 12, ...props },
  ref,
) {
  const reduce = useReducedMotion();
  const layer = useModalLayer();
  return (
    <Primitive.Portal>
      <Primitive.Content
        {...props}
        ref={ref}
        asChild
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
      >
        <motion.div
          className={cn(
            'max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-24px)] overflow-auto rounded-2xl bg-popover text-popover-foreground shadow-popover outline-none origin-[var(--radix-popover-content-transform-origin)]',
            className,
          )}
          style={{ zIndex: Math.max(70, layer + 20) }}
          {...(reduce ? reducedAnimation : popoverAnimation)}
          transition={reduce ? reducedTransition : smoothSpring}
        >
          {children}
        </motion.div>
      </Primitive.Content>
    </Primitive.Portal>
  );
});
