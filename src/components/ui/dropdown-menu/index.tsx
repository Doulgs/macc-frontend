'use client';

import type { ComponentPropsWithoutRef } from 'react';
import { DropdownMenu } from 'radix-ui';
import { cn } from '@/utils';

export function MenuSeparator() {
  return <DropdownMenu.Separator className="-mx-2 my-2 h-px bg-border/60" />;
}

export function MenuContent({
  title,
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenu.Content> & { title: string }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        className={cn(
          'dropdown-content z-[70] min-w-52 max-w-[calc(100vw-24px)] rounded-2xl border border-border bg-popover p-2 text-sm text-popover-foreground shadow-popover',
          className,
        )}
        {...props}
      >
        <DropdownMenu.Label className="dropdown-label px-3 py-2 text-xs font-semibold text-muted-foreground">
          {title}
        </DropdownMenu.Label>
        <MenuSeparator />
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}
