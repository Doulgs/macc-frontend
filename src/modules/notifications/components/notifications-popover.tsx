'use client';

import { Bell } from 'lucide-react';
import { Popover } from '@/components/ui/popover';
import { NotificationsList } from './notifications-list';

export function NotificationsPopover() {
  return (
    <Popover>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Notificações"
          className="inline-flex size-12 min-h-12 items-center justify-center rounded-2xl bg-sidebar-accent text-sidebar-foreground transition-colors hover:bg-sidebar-border data-[state=open]:bg-sidebar-border motion-reduce:transition-none"
        >
          <Bell size={21} aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Content
        aria-labelledby="header-notifications-title"
        align="end"
        className="w-96 border border-border p-3"
      >
        <h2 id="header-notifications-title" className="px-2 py-2 text-base font-semibold">
          Notificações
        </h2>
        <NotificationsList />
      </Popover.Content>
    </Popover>
  );
}
