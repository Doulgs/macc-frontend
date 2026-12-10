'use client';
import { Save } from 'lucide-react';
import { updatePlatformAccount, updateAccountFeature } from '../services/platform.service';
import { List } from '@/components/ui/list';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/api';
import { Input } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/feedback';
import { type Account, type Feature } from '../types/platform-screen.types';
import { usePlatform } from '../hooks/use-platform';
import { grantConfig } from '../utils/grant-config';
import { labels } from '../constants/platform-screen.constants';

export function AccountFeatures({
  account,
  grant,
  refresh,
}: {
  account: Account;
  grant: string;
  refresh: () => Promise<unknown>;
}) {
  const path = `accounts/${account.id}/features`;
  const features = usePlatform<Feature[]>(path, account.id, grant);
  const [busy, setBusy] = useState(false);
  async function updateAccount() {
    const status = account.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    if (
      status === 'SUSPENDED' &&
      !window.confirm(`Suspender a conta ${account.name} e encerrar as sessões ativas?`)
    )
      return;
    setBusy(true);
    try {
      await updatePlatformAccount(account.id, { status }, grantConfig(grant));
      await refresh();
      toast.success('Conta atualizada.');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function updateFeature(feature: Feature, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const workspaceLimit = data.get('workspaceLimit');
    const seatLimit = data.get('seatLimit');
    setBusy(true);
    try {
      await updateAccountFeature(
        path,
        feature.featureKey,
        {
          enabled: data.get('enabled') === 'on',
          workspaceLimit: workspaceLimit ? Number(workspaceLimit) : null,
          seatLimit: seatLimit ? Number(seatLimit) : null,
        },
        grantConfig(grant),
      );
      await features.refetch();
      toast.success('Recurso atualizado.');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-5 shadow-card [&_h2]:text-base [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-muted-foreground [&_label]:grid [&_label]:gap-1.5 [&_label]:text-sm">
      <h2>{account.name}</h2>
      <p>
        {account.brand} · {account.planCode} ·{' '}
        {account.status === 'ACTIVE'
          ? 'Ativa'
          : account.status === 'CLOSED'
            ? 'Encerrada'
            : 'Suspensa'}
      </p>
      {account.status !== 'CLOSED' && (
        <Button
          variant={account.status === 'ACTIVE' ? 'danger' : 'outline'}
          disabled={busy}
          onClick={() => void updateAccount()}
        >
          {account.status === 'ACTIVE' ? 'Suspender conta' : 'Reativar conta'}
        </Button>
      )}
      <h2>Recursos da conta</h2>
      {features.isPending ? (
        <LoadingState rows={3} />
      ) : features.isError ? (
        <ErrorState error={features.error} retry={() => void features.refetch()} />
      ) : (
        <List>
          <List.Body asChild>
            <ul className="m-0 grid list-none gap-2 p-0">
              {features.data.map((feature) => (
                <List.Item asChild key={feature.featureKey}>
                  <li key={feature.featureKey}>
                    <form
                      className="grid justify-items-start gap-3 border-t border-border py-4 [&_label:has(input[type=checkbox])]:flex [&_label:has(input[type=checkbox])]:items-center [&_label:has(input[type=checkbox])]:gap-2"
                      id={'feature-' + feature.featureKey}
                      onSubmit={(event) => void updateFeature(feature, event)}
                    >
                      <label>
                        <input type="checkbox" name="enabled" defaultChecked={feature.enabled} />{' '}
                        {labels[feature.featureKey] ?? feature.featureKey}
                      </label>
                      {feature.featureKey === 'MULTI_WORKSPACE' && (
                        <div className="flex flex-wrap items-end gap-2 [&_label]:flex-[1_1_160px]">
                          <label>
                            Máximo de empresas
                            <Input
                              type="number"
                              name="workspaceLimit"
                              min={1}
                              max={10000}
                              defaultValue={feature.limits.maxWorkspaces}
                              placeholder="Sem limite"
                            />
                          </label>
                          <label>
                            Máximo de usuários
                            <Input
                              type="number"
                              name="seatLimit"
                              min={1}
                              max={100000}
                              defaultValue={feature.limits.maxSeats}
                              placeholder="Sem limite"
                            />
                          </label>
                        </div>
                      )}
                    </form>
                    <div className="flex justify-end">
                      <List.Actions id={feature.featureKey}>
                        <List.Action disabled={busy || account.status === 'CLOSED'}
                          onSelect={() => {
                            const form = document.getElementById('feature-' + feature.featureKey);
                            if (form instanceof HTMLFormElement) form.requestSubmit();
                          }}>
                          <Save aria-hidden="true" /> Salvar recurso
                        </List.Action>
                      </List.Actions>
                    </div>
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
