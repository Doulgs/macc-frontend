import type { ComponentPropsWithoutRef, ReactNode } from 'react';
export type SelectOption = {
  value: string;
  label: ReactNode;
  /** Shown in the trigger when selected; defaults to `label`. */
  selectedLabel?: ReactNode;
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
  allowClear?: boolean;
  /** Shows the selected option as a badge inside the trigger. */
  badge?: boolean;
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
  placeholder: ReactNode;
  clear?: () => void;
  badge: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  trigger: SelectTriggerBindings;
};
