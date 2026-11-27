'use client';
import { useCallback, useEffect, useRef } from 'react';
export function useSearchDebounce(onChange?: (value: string) => void, delay = 0) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<string | null>(null);
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  }, [onChange]);
  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
  }, []);
  const flush = useCallback(() => {
    if (pending.current !== null) callback.current?.(pending.current);
    cancel();
  }, [cancel]);
  const emitDebounced = useCallback(
    (value: string) => {
      cancel();
      if (!delay) {
        callback.current?.(value);
        return;
      }
      pending.current = value;
      timer.current = setTimeout(flush, delay);
    },
    [cancel, delay, flush],
  );
  useEffect(() => cancel, [cancel]);
  return { emitDebounced, flush, cancel };
}
