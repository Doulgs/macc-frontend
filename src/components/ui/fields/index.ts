'use client';
import { InputControllerRoot } from './input-controller';
import { InputLabel } from './parts/input-label';
import { InputContainer } from './parts/input-container';
import { InputField } from './parts/input-field';
import { InputIcon } from './parts/input-icon';
import { InputHelperText } from './parts/input-helper-text';
import { InputClearButton } from './parts/input-clear-button';
import { InputCounter } from './parts/input-counter';
export const InputController = Object.assign(InputControllerRoot, {
  Label: InputLabel,
  Container: InputContainer,
  Field: InputField,
  Icon: InputIcon,
  HelperText: InputHelperText,
  ClearButton: InputClearButton,
  Counter: InputCounter,
});
export { RequiredMark } from './parts/input-label';
export { FieldRoot as Field } from './field';
export { Input, Textarea, InputField } from './parts/input-field';
export { InputLabel, InputContainer, InputIcon, InputHelperText, InputClearButton, InputCounter };
export { RadioCard, RadioCardGroup } from './parts/radio-card';
export { inputClassName } from './core/input-styles';
export { useInputController } from './hooks/use-input-controller';
export type { FieldProps, FieldBindings, InputControllerProps } from './core/input-types';

export type { InputMask } from './core/input-mask';
