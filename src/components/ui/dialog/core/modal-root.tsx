'use client';
import { Dialog as Primitive } from 'radix-ui';
import { ModalContext, useModalContextOptional } from './modal-context';
import type { ModalRootProps } from './modal-types';
export function ModalRoot({
  open,
  onOpenChange,
  children,
  busy = false,
  hasDescription = false,
  closeOnBackdrop = false,
  onClose,
  onExitComplete,
  layer,
}: ModalRootProps) {
  const parent = useModalContextOptional();
  const zIndex = layer !== undefined ? 50 + layer * 20 : (parent?.zIndex ?? 30) + 20;
  const close = (
    reason: 'backdrop' | 'escape' | 'close-button' | 'programmatic' = 'programmatic',
  ) => {
    if (busy) return;
    onClose?.(reason);
    onOpenChange(false);
  };
  return (
    <ModalContext.Provider
      value={{
        open,
        busy,
        hasDescription,
        closeOnBackdrop,
        zIndex,
        close,
        onExitComplete,
      }}
    >
      <Primitive.Root
        open={open}
        onOpenChange={(next) => {
          if (next) onOpenChange(true);
          else close();
        }}
      >
        {children}
      </Primitive.Root>
    </ModalContext.Provider>
  );
}
