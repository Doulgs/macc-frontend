'use client';
import { ModalRoot } from './core/modal-root';
import { ModalPortal } from './core/modal-portal';
import { ModalOverlay } from './core/modal-overlay';
import { ModalContent } from './core/modal-content';
import { ModalHeader } from './parts/modal-header';
import { ModalBody } from './parts/modal-body';
import { ModalFooter } from './parts/modal-footer';
import { ModalClose } from './parts/modal-close';
import { ModalTransition } from './parts/modal-transition';
export const Modal = Object.assign(ModalRoot, {
  Portal: ModalPortal,
  Overlay: ModalOverlay,
  Content: ModalContent,
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
  Transition: ModalTransition,
});
export { Dialog } from './integrations/legacy-dialog';
export {
  ModalRoot,
  ModalPortal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalClose,
  ModalTransition,
};
export { ModalBody as DialogBody, ModalFooter as DialogFooter, ModalClose as DialogClose };
export { ModalPresence } from './parts/modal-transition';
export { ModalProvider, useModalService } from './service/modal-provider';
export { useModal } from './service/use-modal';
export type {
  DialogProps,
  ModalRootProps,
  ModalSize,
  ModalCloseReason,
  ModalOpenOptions,
  ModalResult,
} from './core/modal-types';

export { useModalLayer } from './core/modal-context';
