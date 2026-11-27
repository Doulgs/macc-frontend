'use client';
import { ButtonRoot } from './button';
import { ButtonContent } from './parts/button-content';
import { ButtonLabel } from './parts/button-label';
import { ButtonDescription } from './parts/button-description';
import { ButtonIcon } from './parts/button-icon';
import { ButtonSpinner } from './parts/button-spinner';
import { ButtonBadge } from './parts/button-badge';
import { ButtonShortcut } from './parts/button-shortcut';
import { ButtonGroup } from './parts/button-group';
import { Button as FormButton } from './integrations/legacy-form';
export const Button = Object.assign(FormButton, {
  Content: ButtonContent,
  Label: ButtonLabel,
  Description: ButtonDescription,
  Icon: ButtonIcon,
  Spinner: ButtonSpinner,
  Badge: ButtonBadge,
  Shortcut: ButtonShortcut,
  Group: ButtonGroup,
  Root: ButtonRoot,
});
export {
  ButtonRoot,
  ButtonContent,
  ButtonLabel,
  ButtonIcon,
  ButtonDescription,
  ButtonSpinner,
  ButtonBadge,
  ButtonShortcut,
  ButtonGroup,
};
export { buttonVariants } from './core/button-styles';
export { useButtonLoading } from './hooks/use-button-loading';
export type { ButtonProps, ButtonVariant, ButtonSize } from './core/button-types';
