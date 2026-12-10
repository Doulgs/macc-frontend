import { PageHeading } from '@/components/layout/page-heading';
import { NotificationsList } from '../components/notifications-list';

export function NotificationsScreen() {
  return (
    <section data-layout="list-page" className="flex min-h-0 flex-col lg:h-full">
      <PageHeading eyebrow="Workspace" title="Notificações" />
      <NotificationsList />
    </section>
  );
}
