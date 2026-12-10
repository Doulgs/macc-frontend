'use client';
import { List } from '@/components/ui/list';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/feedback';
import { usePlatform } from '../hooks/use-platform';
import { type Brand } from '../types/platform-screen.types';
import { BrandForm } from './brand-form';
import { Domains } from './domains';

export function Brands({ grant }: { grant: string }) {
  const cache = useQueryClient();
  const brands = usePlatform<Brand[]>('whitelabels', undefined, grant);
  const [selection, setSelection] = useState<string>();
  const selected =
    selection === 'new'
      ? undefined
      : (brands.data?.find((brand) => brand.id === selection) ?? brands.data?.[0]);
  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-5 shadow-card [&_h2]:text-base [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-muted-foreground [&_label]:grid [&_label]:gap-1.5 [&_label]:text-sm">
        <h2>Marcas</h2>
        <Button variant="outline" onClick={() => setSelection('new')}>
          Nova marca
        </Button>
        {brands.isPending ? (
          <LoadingState rows={2} />
        ) : brands.isError ? (
          <ErrorState error={brands.error} retry={() => void brands.refetch()} />
        ) : (
          <List>
            <List.Body asChild>
              <ul className="m-0 grid max-h-56 list-none gap-1 overflow-auto p-0 lg:max-h-[58vh] [&>li>button[aria-pressed]]:grid [&>li>button[aria-pressed]]:w-full [&>li>button[aria-pressed]]:gap-1 [&>li>button[aria-pressed]]:rounded-lg [&>li>button[aria-pressed]]:border [&>li>button[aria-pressed]]:border-transparent [&>li>button[aria-pressed]]:px-3 [&>li>button[aria-pressed]]:py-2 [&>li>button[aria-pressed]]:text-left [&>li>button[aria-pressed]:hover]:bg-surface-subtle [&>li>button[aria-pressed=true]]:border-border [&>li>button[aria-pressed=true]]:bg-accent [&_small]:text-xs [&_small]:break-words [&_small]:text-muted-foreground">
                {brands.data.map((brand) => (
                  <List.Item asChild key={brand.id}>
                    <li className="flex items-center gap-1">
                      <button
                        type="button"
                        className="min-w-0 flex-1"
                        aria-pressed={selected?.id === brand.id}
                        onClick={() => setSelection(brand.id)}
                      >
                        <span>{brand.name}</span>
                        <small>{brand.primaryDomain}</small>
                      </button>
                      <List.Actions id={brand.id} />
                    </li>
                  </List.Item>
                ))}
              </ul>
            </List.Body>
          </List>
        )}
      </aside>
      <div className="grid min-w-0 gap-5">
        {(selected || selection === 'new') && (
          <BrandForm
            key={'brand:' + (selected?.id ?? 'new')}
            brand={selected}
            grant={grant}
            onSaved={async (id) => {
              await cache.invalidateQueries({ queryKey: ['platform'] });
              setSelection(id);
            }}
          />
        )}
        {selected && <Domains key={'domains:' + selected.id} brand={selected} grant={grant} />}
      </div>
    </div>
  );
}
