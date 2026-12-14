'use client';
import { ModalRoot } from '../core/modal-root';
import { ModalPortal } from '../core/modal-portal';
import { ModalOverlay } from '../core/modal-overlay';
import { ModalContent } from '../core/modal-content';
import { ModalHeader } from '../parts/modal-header';
import { ModalBody } from '../parts/modal-body';
import type { DialogProps } from '../core/modal-types';
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  compactDescription,
  children,
  busy = false,
  icon,
  headerActions,
  iconColor,
  size = 'lg',
  composed = false,
}: DialogProps) {
  return (
    <ModalRoot open={open} onOpenChange={onOpenChange} busy={busy} hasDescription={!!description}>
      <ModalPortal>
        <ModalOverlay />
        <ModalContent size={size}>
          <ModalHeader title={title} subtitle={description} compactSubtitle={compactDescription} icon={icon} iconColor={iconColor} actions={headerActions} />
          {composed ? children : <ModalBody>{children}</ModalBody>}
        </ModalContent>
      </ModalPortal>
    </ModalRoot>
  );
}
