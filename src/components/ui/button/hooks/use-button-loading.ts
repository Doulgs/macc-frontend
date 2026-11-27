'use client';
import { useRef, useState } from 'react';
import type { ButtonClickHandler } from '../core/button-types';
export function useButtonLoading({
  loading = false,
  parentLoading = false,
  disabled = false,
  onClick,
}: {
  loading?: boolean;
  parentLoading?: boolean;
  disabled?: boolean;
  onClick?: ButtonClickHandler;
}) {
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const effectiveLoading = loading || parentLoading || pending;
  const effectiveDisabled = disabled || effectiveLoading;
  const handleClick: ButtonClickHandler = (event) => {
    if (effectiveDisabled || inFlight.current) {
      event.preventDefault();
      return;
    }
    const result = onClick?.(event);
    if (!result || typeof result.then !== 'function') return;
    inFlight.current = true;
    setPending(true);
    return result.finally(() => {
      inFlight.current = false;
      setPending(false);
    });
  };
  return { effectiveLoading, effectiveDisabled, handleClick };
}
