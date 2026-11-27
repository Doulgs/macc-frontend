'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { Dialog as Primitive } from 'radix-ui';
import { useModalContext } from './modal-context';
export function ModalOverlay() {
  const { zIndex } = useModalContext();
  const reduce = useReducedMotion();
  return (
    <Primitive.Overlay forceMount asChild>
      <motion.div
        className="dialog-overlay fixed inset-0 bg-overlay backdrop-blur-[1px] [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none"
        style={{ zIndex }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0.08 : 0.18 }}
      />
    </Primitive.Overlay>
  );
}
