import type { Metadata } from 'next';
import { AgendaScreen } from '@/modules/agenda';

export const metadata: Metadata = { title: 'Kanban' };

export default function Page() {
  return <AgendaScreen board />;
}
