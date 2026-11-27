'use client';
import { Slot } from 'radix-ui';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { useModalContext } from '../core/modal-context';
export const ModalClose = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<'button'> & { asChild?: boolean }
>(function ModalClose({ asChild, onClick, disabled, type = 'button', ...props }, ref) {
  const { close, busy } = useModalContext();
  const Component = asChild ? Slot.Root : 'button';
  return (
    <Component
      ref={ref}
      {...props}
      type={asChild ? undefined : type}
      disabled={busy || disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) close('close-button');
      }}
    />
  );
});
