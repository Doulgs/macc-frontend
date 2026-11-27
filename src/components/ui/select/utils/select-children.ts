import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import type { SelectOption } from '../core/select-types';
export function optionsFromChildren(children: ReactNode): SelectOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (
      !isValidElement<{
        value?: string;
        children?: ReactNode;
        disabled?: boolean;
      }>(child)
    )
      return [];
    if (child.type === Fragment) return optionsFromChildren(child.props.children);
    if (typeof child.props.value !== 'string') return [];
    return [
      {
        value: child.props.value,
        label: child.props.children,
        disabled: child.props.disabled,
      },
    ];
  });
}
