'use client';

import { useEffect } from 'react';
import { usePreferences } from '@/stores/preferences.store';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    function apply() {
      const { theme } = usePreferences.getState();
      document.documentElement.dataset.theme =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
    }
    void Promise.resolve(usePreferences.persist.rehydrate()).then(apply);
    const unsubscribe = usePreferences.subscribe(apply);
    media.addEventListener('change', apply);
    return () => {
      unsubscribe();
      media.removeEventListener('change', apply);
    };
  }, []);
  return children;
}
