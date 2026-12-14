import type { InputMask } from './input-mask';
import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';
export type FieldBindings = {
  id: string;
  'aria-invalid': boolean;
  'aria-required'?: true;
  'aria-describedby'?: string;
};
export type FieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (props: FieldBindings) => ReactNode;
  className?: string;
};
export type FieldContextValue = {
  id: string;
  labelId: string;
  required?: boolean;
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
  masc?: InputMask;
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
