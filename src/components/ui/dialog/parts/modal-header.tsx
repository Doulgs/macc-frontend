'use client';
import type { ReactNode } from 'react';
import { Dialog as Primitive } from 'radix-ui';
import { PanelsTopLeft, X } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '../../button';
import { useModalContext } from '../core/modal-context';
export function ModalHeader({
  title,
  subtitle = 'Confira as informações e conclua a ação.',
  icon,
  className,
}: {
  title: ReactNode;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
}) {
  const { close, busy } = useModalContext();
  return (
    <header
      className={cn(
        'dialog-header relative z-10 flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3 shadow-card',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="dialog-icon grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-card [&_svg]:size-5"
      >
        {icon ?? <PanelsTopLeft />}
      </span>
      <div className="min-w-0 flex-1">
        <Primitive.Title className="text-lg leading-6 font-semibold tracking-[-.02em] text-foreground">
          {title}
        </Primitive.Title>
        {subtitle && (
          <Primitive.Description className="mt-1 text-sm leading-5 text-muted-foreground">
            {subtitle}
          </Primitive.Description>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0 rounded-xl text-muted-foreground"
        aria-label="Fechar"
        disabled={busy}
        onClick={() => close('close-button')}
      >
        <X size={20} />
      </Button>
    </header>
  );
}
