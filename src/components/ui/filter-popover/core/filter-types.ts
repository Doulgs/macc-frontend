import type { ReactNode } from 'react';
export type FilterPopoverProps = {
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  count?: number;
};
export type FilterContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  count: number;
};
