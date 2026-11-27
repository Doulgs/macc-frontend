import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { modalFooterClass } from '../core/modal-styles';
export function ModalFooter({ className, ...props }: ComponentPropsWithoutRef<'footer'>) {
  return <footer className={cn(modalFooterClass, className)} {...props} />;
}
