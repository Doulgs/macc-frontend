import type { ModalInstance, ModalOpenOptions, ModalResult } from '../core/modal-types';
// A provider owns each store. Server requests and workspaces never share instances.
export function createModalStore() {
  let instances: ModalInstance[] = [];
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  const close = (id: string, result?: unknown) => {
    const instance = instances.find((item) => item.id === id);
    if (!instance?.isOpen) return;
    instances = instances.map((item) => (item.id === id ? { ...item, isOpen: false } : item));
    instance.resolve(result);
    emit();
  };
  const remove = (id: string) => {
    if (instances.find((item) => item.id === id)?.isOpen) return;
    instances = instances.filter((item) => item.id !== id);
    emit();
  };
  const open = <T = unknown>(options: ModalOpenOptions<T>): ModalResult<T> => {
    const id = crypto.randomUUID();
    let resolve!: (result: T | undefined) => void;
    const onResult = new Promise<T | undefined>((done) => {
      resolve = done;
    });
    instances = [
      ...instances,
      {
        id,
        layer: instances.reduce((highest, instance) => Math.max(highest, instance.layer), -1) + 1,
        options: options as ModalOpenOptions,
        isOpen: true,
        resolve: (result) => resolve(result as T | undefined),
      },
    ];
    emit();
    return { id, close: (result) => close(id, result), onResult };
  };
  const closeAll = () => {
    const current = instances.filter((item) => item.isOpen).map((item) => item.id);
    current.forEach((id) => close(id));
  };
  return {
    open,
    close,
    closeAll,
    remove,
    getSnapshot: () => instances,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy: () => {
      instances.forEach((item) => {
        if (item.isOpen) item.resolve(undefined);
      });
      instances = [];
      emit();
    },
  };
}
export type ModalStore = ReturnType<typeof createModalStore>;
