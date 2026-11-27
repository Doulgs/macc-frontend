'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { UIProvider } from '@/providers/ui-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import { errorStatus } from '@/api';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) => count < 1 && (errorStatus(error) ?? 500) >= 500,
          },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <UIProvider>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            toastOptions={{
              style: {
                background: 'var(--popover)',
                color: 'var(--foreground)',
                borderColor: 'var(--border)',
              },
            }}
          />
        </UIProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
