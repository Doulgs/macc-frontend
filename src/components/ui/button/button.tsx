'use client';
import { forwardRef } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '../../../utils/index';
import { ButtonContext } from './core/button-context';
import { buttonVariants } from './core/button-styles';
import type { ButtonProps } from './core/button-types';
import { useButtonLoading } from './hooks/use-button-loading';
import { ButtonSpinner } from './parts/button-spinner';
export const ButtonRoot = forwardRef<HTMLButtonElement, ButtonProps>(function ButtonRoot(
  {
    asChild,
    className,
    variant = 'primary',
    size = 'default',
    loading,
    parentLoading,
    loadingText,
    label,
    icon,
    description,
    fullWidth,
    children,
    disabled,
    onClick,
    type = 'button',
    ...props
  },
  ref,
) {
  const { effectiveLoading, effectiveDisabled, handleClick } = useButtonLoading({
    loading,
    parentLoading,
    disabled,
    onClick,
  });
  const Component = asChild ? Slot.Root : 'button';
  const content =
    label !== undefined ? (
      <>
        {icon}
        <span className="min-w-0">
          {label}
          {description && (
            <span className="block text-xs font-normal opacity-80">{description}</span>
          )}
        </span>
      </>
    ) : (
      children
    );
  return (
    <ButtonContext.Provider
      value={{
        loading: effectiveLoading,
        disabled: effectiveDisabled,
        variant,
        size,
      }}
    >
      <Component
        ref={ref}
        type={asChild ? undefined : type}
        disabled={asChild ? undefined : effectiveDisabled}
        aria-disabled={asChild && effectiveDisabled ? true : undefined}
        aria-busy={effectiveLoading || undefined}
        className={cn(buttonVariants({ variant, size }), fullWidth && 'w-full', className)}
        onClick={handleClick}
        {...props}
      >
        {asChild ? (
          children
        ) : effectiveLoading ? (
          <>
            {loadingText ? (
              <>
                <ButtonSpinner />
                {loadingText}
              </>
            ) : (
              <>
                <span className="invisible inline-flex items-center gap-2">{content}</span>
                <ButtonSpinner className="absolute" />
              </>
            )}
          </>
        ) : (
          content
        )}
      </Component>
    </ButtonContext.Provider>
  );
});
