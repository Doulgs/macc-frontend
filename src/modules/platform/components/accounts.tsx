'use client';
import { List } from '@/components/ui/list';
import { useState } from 'react';
import { FilterPopover } from '@/components/ui/filter-popover';
import { Field } from '@/components/ui/fields';
import { SearchInput } from '@/components/ui/search-input';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { usePlatform } from '../hooks/use-platform';
import { type Account } from '../types/platform-screen.types';
import { AccountFeatures } from './account-features';

export function Accounts({ grant }: { grant: string }) {
  const accounts = usePlatform<Account[]>('accounts', undefined, grant);
  const [selection, setSelection] = useState('');
  const selected = accounts.data?.find((account) => account.id === selection) ?? accounts.data?.[0];
  const [search, setSearch] = useState('');
  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-5 shadow-card [&_h2]:text-base [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-muted-foreground [&_label]:grid [&_label]:gap-1.5 [&_label]:text-sm">
        <div className="panel-title mb-4 flex flex-wrap items-start justify-between gap-3 [&_h2]:text-base [&_h2]:font-semibold [&_p]:mt-1 [&_p]:text-xs [&_p]:text-muted-foreground">
          <h2>Contas</h2>
          <FilterPopover count={search ? 1 : 0}>
            <Field label="Buscar">
              {(props) => (
                <SearchInput
                  {...props}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nome ou identificador"
                />
              )}
            </Field>
          </FilterPopover>
        </div>
        {accounts.isPending ? (
          <LoadingState rows={2} />
        ) : accounts.isError ? (
          <ErrorState error={accounts.error} retry={() => void accounts.refetch()} />
        ) : (
          <List>
            <List.Body asChild>
              <ul className="m-0 grid max-h-56 list-none gap-1 overflow-auto p-0 lg:max-h-[58vh] [&>li>button[aria-pressed]]:grid [&>li>button[aria-pressed]]:w-full [&>li>button[aria-pressed]]:gap-1 [&>li>button[aria-pressed]]:rounded-lg [&>li>button[aria-pressed]]:border [&>li>button[aria-pressed]]:border-transparent [&>li>button[aria-pressed]]:px-3 [&>li>button[aria-pressed]]:py-2 [&>li>button[aria-pressed]]:text-left [&>li>button[aria-pressed]:hover]:bg-surface-subtle [&>li>button[aria-pressed=true]]:border-border [&>li>button[aria-pressed=true]]:bg-accent [&_small]:text-xs [&_small]:break-words [&_small]:text-muted-foreground">
                {accounts.data
                  .filter((account) =>
                    `${account.name} ${account.slug}`.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((account) => (
                    <List.Item asChild key={account.id}>
                      <li className="flex items-center gap-1">
                        <button
                          type="button"
                          className="min-w-0 flex-1"
                        aria-pressed={selected?.id === account.id}
                          onClick={() => setSelection(account.id)}
                        >
                          <span>{account.name}</span>
                          <small>{account.slug}</small>
                        </button>
                      <List.Actions id={account.id} />
                      </li>
                    </List.Item>
                  ))}
              </ul>
            </List.Body>
          </List>
        )}
      </aside>
      {selected ? (
        <AccountFeatures
          key={selected.id}
          account={selected}
          grant={grant}
          refresh={accounts.refetch}
        />
      ) : (
        !accounts.isPending && !accounts.isError && <EmptyState title="Nenhuma conta cadastrada" />
      )}
    </div>
  );
}
