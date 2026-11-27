import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { modalBodyClass } from '../core/modal-styles';
export function ModalBody({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn(modalBodyClass, className)} {...props} />;
}
