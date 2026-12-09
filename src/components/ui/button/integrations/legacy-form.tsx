'use client';
import { forwardRef } from 'react';
import { ButtonRoot } from '../button';
import type { ButtonProps } from '../core/button-types';
// Existing HourTech forms rely on the browser's default submit-button behavior.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { type = 'submit', ...props },
  ref,
) {
  return <ButtonRoot ref={ref} type={type} {...props} />;
});
