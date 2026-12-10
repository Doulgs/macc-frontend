'use client';

import Link from 'next/link';
import { useWorkspace } from '@/contexts/workspace';
import { DashboardScreen } from '@/modules/dashboard';
import { ResourceScreen } from '@/modules/records';
import { EmptyState } from '@/components/ui/feedback';
import { cn } from '@/utils';

const base = '/financeiro/movimentacoes';
const views = [
  { slug: '', title: 'Transações', resource: 'transactions' },
  { slug: 'a-pagar', title: 'Contas a pagar', resource: 'payables' },
  { slug: 'a-receber', title: 'Contas a receber', resource: 'receivables' },
  { slug: 'fluxo-de-caixa', title: 'Fluxo de caixa', resource: null },
] as const;

export function MovementsScreen({
  view,
  query,
}: {
  view: string;
  query: Record<string, string | string[] | undefined>;
}) {
  const { can, feature } = useWorkspace();
  const tabs =
    can('financial.read') && feature('FINANCIAL_CORE')
      ? views.filter(({ resource }) => resource || can('dashboard.read'))
      : [];
  const active = tabs.find(({ slug }) => slug === view);
  if (!active) return <EmptyState title="Visualização indisponível" />;
  const navigation = (
      <nav aria-label="Movimentações" className="flex shrink-0 flex-wrap gap-2">
        {tabs.map(({ slug, title }) => (
          <Link
            key={slug}
            href={slug ? base + '/' + slug : base}
            aria-current={slug === view ? 'page' : undefined}
            className={cn(
              'rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent',
              slug === view && 'bg-accent text-accent-foreground',
            )}
          >
            {title}
          </Link>
        ))}
      </nav>
  );
  return (
    <div
      data-layout={active.resource ? 'list-page' : undefined}
      className="flex min-h-0 flex-col [&>section]:flex-1 [&>section]:lg:h-auto lg:has-[>section]:h-full"
    >
      {active.resource ? (
        <ResourceScreen
          resource={active.resource}
          heading="Movimentações"
          headerNavigation={navigation}
          key={view + JSON.stringify(query)}
          initialCreate={typeof query.novo === 'string' ? query.novo : undefined}
          queryFilters={query}
        />
      ) : (
        <DashboardScreen query={query} cashflow heading="Movimentações" headerNavigation={navigation} />
      )}
    </div>
  );
}
