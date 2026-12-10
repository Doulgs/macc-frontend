'use client';
import { currentMonth, money } from '@/utils';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';
import { Wallet } from 'lucide-react';
import Link from 'next/link';

export function HeaderBalance() {
  const { workspace, can, feature } = useWorkspace();
  const allowed = can('dashboard.read') && can('financial.read') && feature('FINANCIAL_CORE');
  const summary = useScopedQuery<{ currentBalance: string }>(
    '/dashboard/summary',
    currentMonth(workspace.timezone),
    {
      enabled: allowed,
    },
  );
  if (!allowed) return null;
  return (
    <Link
      href="/financeiro/contas"
      aria-label="Consultar saldo disponível"
      className="hidden min-h-12 items-center gap-3 rounded-2xl bg-sidebar-accent px-4 py-2 text-sidebar-foreground transition-colors hover:bg-sidebar-border xl:flex"
    >
      <Wallet size={21} aria-hidden="true" />
      <span className="grid gap-0.5">
        <span className="text-[11px] leading-3 text-sidebar-muted">Saldo disponível</span>
        <strong className="text-sm leading-4 tabular-nums">
          {summary.isPending
            ? 'Carregando…'
            : summary.isError
              ? 'Indisponível'
              : money(summary.data?.currentBalance, workspace.currency)}
        </strong>
      </span>
    </Link>
  );
}
