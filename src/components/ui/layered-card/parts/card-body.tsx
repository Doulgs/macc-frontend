'use client';
import type { LayeredCardProps } from '../core/card-types';
import { useCardContext } from '../core/card-context';
import { cn } from '@/utils';
export function CardBody({
  description,
  children,
}: Pick<LayeredCardProps, 'description' | 'children'>) {
  const { variant } = useCardContext();
  return (
    <div
      className={cn(
        'layered-body relative z-1 -mt-[var(--layered-overlap)] flex min-w-0 w-full flex-1 flex-col rounded-2xl border-0 bg-layered-body text-foreground shadow-card',
        variant === 'metric' ? 'gap-2 p-4' : 'p-4 sm:p-5',
      )}
    >
      {description && (
        <p className="layered-description mb-4 text-xs leading-[1.5] text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
