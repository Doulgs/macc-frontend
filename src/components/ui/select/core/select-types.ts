import type { ComponentPropsWithoutRef, ReactNode } from 'react';
export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};
export type SelectProps = {
  children?: ReactNode;
  options?: SelectOption[];
  composed?: boolean;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  onValueChange?: (value: string) => void;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};
export type SelectTriggerBindings = Omit<
  ComponentPropsWithoutRef<'button'>,
  'value' | 'defaultValue' | 'onChange'
>;
export type SelectContextValue = {
  options: SelectOption[];
  selected: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: SelectTriggerBindings;
};
