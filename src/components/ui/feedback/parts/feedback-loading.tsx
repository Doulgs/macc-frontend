'use client';
export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Carregando"
      className="skeleton-stack grid w-full gap-3 p-1"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div
          className="skeleton h-9 animate-pulse rounded-lg bg-muted motion-reduce:animate-none"
          key={index}
        />
      ))}
    </div>
  );
}
