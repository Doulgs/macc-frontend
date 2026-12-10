'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Button } from '../../button';
import { SearchRoot } from '../core/search-root';
import type { SearchInputProps } from '../core/search-types';

export function ExpandableSearch({
  onSearch,
  ...props
}: SearchInputProps & { onSearch?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const restoreFocus = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const focusInput = useCallback((input: HTMLInputElement | null) => input?.focus(), []);
  const setTrigger = useCallback((element: HTMLButtonElement | null) => {
    if (element && restoreFocus.current) {
      restoreFocus.current = false;
      element.focus();
    }
  }, []);

  useEffect(() => {
    if (!expanded) return;
    let collapse: ReturnType<typeof setTimeout> | undefined;

    function handleOutsideClick(event: MouseEvent) {
      if (event.target instanceof Node && !form.current?.contains(event.target)) {
        // Let the clicked control finish handling the event before the toolbar changes width.
        clearTimeout(collapse);
        collapse = setTimeout(() => setExpanded(false), 0);
      }
    }

    document.addEventListener('click', handleOutsideClick, true);
    return () => {
      document.removeEventListener('click', handleOutsideClick, true);
      clearTimeout(collapse);
    };
  }, [expanded]);

  if (!expanded) {
    return (
      <Button ref={setTrigger} type="button" variant="outline" aria-expanded={false}
        onClick={() => setExpanded(true)}>
        <SearchIcon size={16} aria-hidden="true" /> Buscar
      </Button>
    );
  }

  return (
    <form ref={form} role="search" className="w-64 max-w-full min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch?.();
      }}>
      <SearchRoot {...props} ref={focusInput} aria-label={props['aria-label'] ?? 'Buscar registros'}
        onKeyDown={(event) => {
          props.onKeyDown?.(event);
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault();
            event.stopPropagation();
            restoreFocus.current = true;
            setExpanded(false);
          }
        }}
      />
    </form>
  );
}
