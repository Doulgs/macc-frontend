'use client';
import { markNotificationRead } from '../services/notifications.service';
import { List } from '@/components/ui/list';

import { useMutation } from '@tanstack/react-query';
import { BellRing, Check } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { companyHeaders, errorMessage } from '@/api';
import { useRefreshWorkspace, useScopedQuery, useWorkspace } from '@/contexts/workspace';

type Notice = {
  id: string;
  type: string;
  payload: { workflow?: string; trigger?: string };
  createdAt: string;
  readAt?: string | null;
};
const subjects: Record<string, string> = {
  BUDGET_SUBMITTED: 'Orçamento enviado',
  EXPENSE_CONFIRMED: 'Despesa confirmada',
  PAYABLE_DUE: 'Conta perto do vencimento',
};

export function NotificationsScreen() {
  const { company } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const notices = useScopedQuery<Notice[]>('/notifications');
  const read = useMutation({
    mutationFn: (id: string) =>
      markNotificationRead(id, {}, { headers: companyHeaders(company.id) }),
    onSuccess: refresh,
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <section data-layout="list-page" className="flex min-h-0 flex-col lg:h-full">
      <PageHeading
        eyebrow="Workspace"
        title="Notificações"
        subtitle="Avisos e solicitações da empresa ativa."
      />
      {notices.isPending ? (
        <LoadingState />
      ) : notices.isError ? (
        <ErrorState error={notices.error} retry={() => void notices.refetch()} />
      ) : !notices.data.length ? (
        <EmptyState
          title="Nenhuma notificação"
          detail="Os avisos de automações e pedidos de aprovação aparecem aqui."
        />
      ) : (
        <List className="flex-1">
          <List.Body asChild>
            <ul className="m-0 list-none rounded-2xl bg-card p-0 [&_li]:grid [&_li]:grid-cols-[auto_minmax(0,1fr)] [&_li]:items-center [&_li]:gap-3 [&_li]:p-4 [&_li>svg]:text-primary [&_p]:mt-1 [&_p]:text-sm [&_p]:text-muted-foreground sm:[&_li]:grid-cols-[auto_minmax(0,1fr)_auto]">
              {notices.data.map((notice) => (
                <List.Item asChild key={notice.id}>
                  <li key={notice.id}>
                    <BellRing size={20} aria-hidden />
                    <div>
                      <strong>
                        {notice.type === 'REQUEST_APPROVAL'
                          ? 'Solicitação de aprovação'
                          : (subjects[notice.payload.trigger ?? ''] ?? 'Aviso de automação')}
                      </strong>
                      <p>
                        {notice.payload.workflow ?? 'Automação'} ·{' '}
                        {new Intl.DateTimeFormat('pt-BR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                          timeZone: company.timezone,
                        }).format(new Date(notice.createdAt))}
                      </p>
                    </div>
                    {notice.readAt ? (
                      <span className="inline-flex min-h-6 items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                        <Check size={14} /> Lida
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="small"
                        disabled={read.isPending}
                        onClick={() => read.mutate(notice.id)}
                      >
                        Marcar como lida
                      </Button>
                    )}
                  </li>
                </List.Item>
              ))}
            </ul>
          </List.Body>
        </List>
      )}
    </section>
  );
}
