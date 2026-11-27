import type { ComponentPropsWithoutRef } from 'react';
import { cn } from '@/utils';
import { inputContainerClassName } from '../core/input-styles';
export function InputContainer({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn(inputContainerClassName, className)} {...props} />;
}
