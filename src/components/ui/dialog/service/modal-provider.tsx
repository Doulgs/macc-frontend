'use client';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ModalRoot } from '../core/modal-root';
import { ModalPortal } from '../core/modal-portal';
import { ModalOverlay } from '../core/modal-overlay';
import { ModalContent } from '../core/modal-content';
import { ModalHeader } from '../parts/modal-header';
import { ModalBody } from '../parts/modal-body';
import { ModalFooter } from '../parts/modal-footer';
import { createModalStore, type ModalStore } from './modal-store';
const ModalServiceContext = createContext<ModalStore | null>(null);
export function ModalProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createModalStore);
  const instances = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => () => store.destroy(), [store]);
  return (
    <ModalServiceContext.Provider value={store}>
      {children}
      {instances.map((instance) => (
        <ModalRoot
          key={instance.id}
          open={instance.isOpen}
          onOpenChange={(open) => {
            if (!open) store.close(instance.id);
          }}
          hasDescription={!!instance.options.description}
          closeOnBackdrop={instance.options.closeOnBackdrop}
          layer={instance.layer}
          onExitComplete={() => store.remove(instance.id)}
        >
          <ModalPortal>
            <ModalOverlay />
            <ModalContent size={instance.options.size}>
              <ModalHeader
                title={instance.options.title}
                subtitle={instance.options.description}
                icon={instance.options.icon}
              />
              <ModalBody>
                {typeof instance.options.content === 'function'
                  ? instance.options.content({
                      close: (result) => store.close(instance.id, result),
                    })
                  : instance.options.content}
              </ModalBody>
              {instance.options.footer && <ModalFooter>{instance.options.footer}</ModalFooter>}
            </ModalContent>
          </ModalPortal>
        </ModalRoot>
      ))}
    </ModalServiceContext.Provider>
  );
}
export function useModalService() {
  const store = useContext(ModalServiceContext);
  if (!store) throw new Error('ModalProvider não encontrado.');
  const instances = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return {
    open: store.open,
    close: store.close,
    closeAll: store.closeAll,
    hasActiveModals: instances.some((item) => item.isOpen),
  };
}
