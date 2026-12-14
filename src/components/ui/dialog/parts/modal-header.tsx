'use client';
import type { ReactNode } from 'react';
import { Dialog as Primitive } from 'radix-ui';
import { PanelsTopLeft, X } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '../../button';
import { useModalContext } from '../core/modal-context';
export function ModalHeader({
  title,
  subtitle,
  compactSubtitle = false,
  icon,
  iconColor,
  actions,
  className,
}: {
  title: ReactNode;
  subtitle?: string;
  compactSubtitle?: boolean;
  icon?: ReactNode;
  iconColor?: string;
  actions?: ReactNode;
  className?: string;
}) {
  const { close, busy } = useModalContext();
  const badgeColor = iconColor && /^#[0-9a-f]{6}$/i.test(iconColor) ? iconColor : undefined;
  const luminance = badgeColor
    ? [1, 3, 5].reduce((sum, start, index) => {
        const channel = parseInt(badgeColor.slice(start, start + 2), 16) / 255;
        const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        return sum + linear * [0.2126, 0.7152, 0.0722][index];
      }, 0)
    : 0;
  return (
    <header
      className={cn(
        'dialog-header relative z-10 flex shrink-0 items-center gap-3 border-b border-border bg-modal-chrome px-5 py-4 sm:px-6',
        className,
      )}
    >
      <span
        aria-hidden="true"
        style={badgeColor ? { backgroundColor: badgeColor, color: luminance > 0.179 ? "#000" : "#fff" } : undefined}
        className="dialog-icon grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-card [&_svg]:size-5"
      >
        {icon ?? <PanelsTopLeft />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <Primitive.Title className="text-xl leading-7 font-semibold tracking-[-.02em] text-foreground">
          {title}
        </Primitive.Title>
        {subtitle && (
          <Primitive.Description className={cn('text-sm leading-5 text-muted-foreground', !compactSubtitle && 'mt-1')}>
            {subtitle}
          </Primitive.Description>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {actions}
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
      </div>
    </header>
  );
}
