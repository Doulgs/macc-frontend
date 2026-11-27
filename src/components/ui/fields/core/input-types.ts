import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';
export type FieldBindings = {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
};
export type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children: (props: FieldBindings) => ReactNode;
  className?: string;
};
export type FieldContextValue = {
  id: string;
  labelId: string;
  hintId: string;
  error?: string;
  hint?: string;
  contained?: boolean;
  value?: string;
  setValue?: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
};
export type InputControllerProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue'
> & {
  label?: string;
  error?: string;
  hint?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  icon?: ReactNode;
  allowClear?: boolean;
  allowCounter?: boolean;
  containerClassName?: string;
};
