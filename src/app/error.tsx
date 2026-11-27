'use client';
import { Button } from '@/components/ui/button';

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
      <h1>Não foi possível abrir esta página</h1>
      <Button onClick={reset}>Tentar novamente</Button>
    </main>
  );
}
