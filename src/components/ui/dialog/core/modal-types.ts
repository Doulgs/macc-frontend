import type { ReactNode } from 'react';
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type ModalCloseReason = 'backdrop' | 'escape' | 'close-button' | 'programmatic';
export type ModalRootProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  busy?: boolean;
  hasDescription?: boolean;
  closeOnBackdrop?: boolean;
  onClose?: (reason: ModalCloseReason) => void;
  onExitComplete?: () => void;
  layer?: number;
};
export type ModalContextValue = {
  open: boolean;
  busy: boolean;
  hasDescription: boolean;
  closeOnBackdrop: boolean;
  zIndex: number;
  close: (reason?: ModalCloseReason) => void;
  onExitComplete?: () => void;
};
export type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  compactDescription?: boolean;
  children: ReactNode;
  busy?: boolean;
  icon?: ReactNode;
  headerActions?: ReactNode;
  iconColor?: string;
  size?: ModalSize;
  composed?: boolean;
};
export type ModalOpenOptions<T = unknown> = {
  title: string;
  description?: string;
  icon?: ReactNode;
  content: ReactNode | ((props: { close: (result?: T) => void }) => ReactNode);
  footer?: ReactNode;
  size?: ModalSize;
  closeOnBackdrop?: boolean;
};
export type ModalResult<T = unknown> = {
  id: string;
  close: (result?: T) => void;
  onResult: Promise<T | undefined>;
};
export type ModalInstance = {
  id: string;
  layer: number;
  options: ModalOpenOptions;
  isOpen: boolean;
  resolve: (result: unknown) => void;
};
