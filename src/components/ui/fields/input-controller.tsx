'use client';
import { forwardRef, useImperativeHandle } from 'react';
import { cn } from '../../../utils/index';
import type { InputControllerProps } from './core/input-types';
import { InputContext } from './core/input-context';
import { useInputController } from './hooks/use-input-controller';
import { InputLabel } from './parts/input-label';
import { InputHelperText } from './parts/input-helper-text';
import { InputContainer } from './parts/input-container';
import { InputField } from './parts/input-field';
import { InputIcon } from './parts/input-icon';
import { InputClearButton } from './parts/input-clear-button';
import { InputCounter } from './parts/input-counter';
export const InputControllerRoot = forwardRef<HTMLInputElement, InputControllerProps>(
  function InputControllerRoot(
    {
      label,
      error,
      hint,
      icon,
      allowClear,
      allowCounter,
      containerClassName,
      className,
      value,
      defaultValue,
      onValueChange,
      children,
      onChange,
      id,
      ...props
    },
    ref,
  ) {
    const state = useInputController({ id, value, defaultValue, onValueChange });
    useImperativeHandle(ref, () => state.inputRef.current!, [state.inputRef]);
    return (
      <InputContext.Provider
        value={{
          id: state.id,
          labelId: state.id + '-label',
          hintId: state.id + '-hint',
          error,
          hint,
          contained: true,
          required: props.required,
          value: state.value,
          setValue: state.setValue,
          inputRef: state.inputRef,
        }}
      >
        <div className={cn('field grid min-w-0 gap-2', containerClassName)}>
          {children ?? (
            <>
              {label && <InputLabel>{label}</InputLabel>}
              <InputContainer data-invalid={!!error} data-disabled={!!props.disabled}>
                {icon && <InputIcon>{icon}</InputIcon>}
                <InputField
                  ref={state.inputRef}
                  className={className}
                  value={state.value}
                  onChange={(event) => {
                    state.setValue(event.target.value);
                    onChange?.(event);
                  }}
                  {...props}
                />
                {allowCounter && <InputCounter maxLength={props.maxLength} />}
                {allowClear && !props.disabled && !props.readOnly && <InputClearButton />}
              </InputContainer>
              <InputHelperText />
            </>
          )}
        </div>
      </InputContext.Provider>
    );
  },
);
