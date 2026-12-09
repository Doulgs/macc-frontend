'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { z } from 'zod';
import { agendaItemSchema, type AgendaItem } from './agenda-model';

const itemsSchema = z.array(agendaItemSchema);
const changeEvent = 'hourtech:agenda-change';

function serverSnapshot() {
  return null;
}

export function useAgendaStorage(scope: string) {
  const key = 'hourtech:agenda:' + scope;
  const snapshot = useCallback(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);
  const subscribe = useCallback(
    (notify: () => void) => {
      function onStorage(event: StorageEvent) {
        if (event.key === key || event.key === null) notify();
      }
      window.addEventListener('storage', onStorage);
      window.addEventListener(changeEvent, notify);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(changeEvent, notify);
      };
    },
    [key],
  );
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);

  function read(value: string | null): AgendaItem[] {
    if (!value) return [];
    return itemsSchema.parse(JSON.parse(value));
  }

  let items: AgendaItem[] = [];
  let error: string | undefined;
  try {
    items = read(raw);
  } catch {
    error = 'Os dados salvos da agenda não puderam ser lidos.';
  }

  function update(item: AgendaItem, remove = false) {
    try {
      const current = read(localStorage.getItem(key));
      const exists = current.some(({ id }) => id === item.id);
      const next = exists
        ? current.flatMap((entry) => (entry.id === item.id ? (remove ? [] : [item]) : [entry]))
        : remove
          ? current
          : [...current, item];
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(changeEvent));
      return true;
    } catch {
      return false;
    }
  }
  return { items, error, update };
}
