'use client';
import { useRef, type ComponentPropsWithoutRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Dialog as Primitive } from 'radix-ui';
import { cn } from '@/utils';
import {
  smoothSpring,
  modalAnimation,
  reducedAnimation,
  reducedTransition,
} from '../../_shared/animation-config';
import { useModalContext } from './modal-context';
import { modalContentClass, modalSizeClasses } from './modal-styles';
import type { ModalSize } from './modal-types';
export function ModalContent({
  size = 'lg',
  className,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  ...props
}: ComponentPropsWithoutRef<typeof Primitive.Content> & { size?: ModalSize }) {
  const ctx = useModalContext();
  const returnFocus = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  return (
    <div
      className="pointer-events-none fixed inset-0 grid grid-cols-[minmax(0,1fr)] place-items-center p-3 sm:p-5"
      style={{ zIndex: ctx.zIndex + 1 }}
    >
      <Primitive.Content
        forceMount
        asChild
        {...(!ctx.hasDescription ? { 'aria-describedby': undefined } : {})}
        onOpenAutoFocus={(event) => {
          returnFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            if (returnFocus.current?.isConnected)
              returnFocus.current.focus({ preventScroll: true });
          }
        }}
        onEscapeKeyDown={(event) => {
          onEscapeKeyDown?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            ctx.close('escape');
          }
        }}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event);
          if (!event.defaultPrevented && ctx.closeOnBackdrop) ctx.close('backdrop');
          event.preventDefault();
        }}
        {...props}
      >
        <motion.div
          data-modal="true"
          className={cn(modalContentClass, modalSizeClasses[size], className)}
          {...(reduce ? reducedAnimation : modalAnimation)}
          transition={reduce ? reducedTransition : smoothSpring}
        >
          {children}
        </motion.div>
      </Primitive.Content>
    </div>
  );
}
