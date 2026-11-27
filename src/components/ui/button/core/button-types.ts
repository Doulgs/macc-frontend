import type { ComponentPropsWithoutRef, MouseEvent, ReactNode } from 'react';
export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'destructive' | 'link';
export type ButtonSize = 'default' | 'small' | 'icon' | 'sm' | 'md' | 'lg';
export type ButtonClickHandler = (event: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
export type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & {
  asChild?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  parentLoading?: boolean;
  loadingText?: string;
  label?: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
  fullWidth?: boolean;
  onClick?: ButtonClickHandler;
};
export type ButtonContextValue = {
  loading: boolean;
  disabled: boolean;
  size: ButtonSize;
  variant: ButtonVariant;
};
