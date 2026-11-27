'use client';
import type { LayeredCardProps } from '../core/card-types';
import { useCardContext } from '../core/card-context';
import { cn } from '@/utils';
export function CardHeader({
  title,
  icon,
  actions,
}: Pick<LayeredCardProps, 'title' | 'icon' | 'actions'>) {
  const { variant, featured } = useCardContext();
  return (
    <header
      className={cn(
        'layered-header relative z-0 mx-[var(--layered-header-inset)] flex min-w-0 items-center justify-between gap-2 rounded-2xl border-0 bg-layered-shell text-layered-header-foreground',
        variant === 'metric'
          ? 'min-h-[calc(2.25rem+var(--layered-overlap))] px-3.5 pt-2 pb-[calc(.5rem+var(--layered-overlap))]'
          : 'min-h-[calc(2.75rem+var(--layered-overlap))] px-[18px] pt-2.5 pb-[calc(.625rem+var(--layered-overlap))]',
        featured && 'bg-layered-featured-shell text-layered-featured-foreground',
      )}
    >
      <div className="layered-title flex min-w-0 items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
        {icon && <span aria-hidden="true">{icon}</span>}
        <h2 className="min-w-0 text-sm leading-5 font-medium tracking-[-0.015em] break-words">
          {title}
        </h2>
      </div>
      {actions && (
        <div className="layered-actions flex shrink-0 items-center gap-1 text-xs">{actions}</div>
      )}
    </header>
  );
}
