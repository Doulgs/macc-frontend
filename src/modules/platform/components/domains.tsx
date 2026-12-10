'use client';
import { Globe } from 'lucide-react';
import { addPlatformDomain, verifyPlatformDomain } from '../services/platform.service';
import { List } from '@/components/ui/list';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/api';
import { Input } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { ErrorState, LoadingState } from '@/components/ui/feedback';
import { type Brand, type Domain } from '../types/platform-screen.types';
import { usePlatform } from '../hooks/use-platform';
import { grantConfig } from '../utils/grant-config';

export function Domains({ brand, grant }: { brand: Brand; grant: string }) {
  const path = `whitelabels/${brand.id}/domains`;
  const domains = usePlatform<Domain[]>(path, brand.id, grant);
  const [busy, setBusy] = useState(false);
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const hostname = new FormData(form).get('hostname');
    setBusy(true);
    try {
      await addPlatformDomain(path, { hostname }, grantConfig(grant));
      form.reset();
      await domains.refetch();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function verify(id: string) {
    setBusy(true);
    try {
      await verifyPlatformDomain(path, id, {}, grantConfig(grant));
      await domains.refetch();
      toast.success('Domínio verificado.');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-5 shadow-card [&_h2]:text-base [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-muted-foreground [&_label]:grid [&_label]:gap-1.5 [&_label]:text-sm">
      <h2>Domínios</h2>
      <form className="flex flex-wrap items-end gap-2 [&_label]:flex-[1_1_160px]" onSubmit={add}>
        <label>
          Novo domínio
          <Input
            name="hostname"
            autoComplete="off"
            required
            maxLength={247}
            placeholder="app.exemplo.com.br"
          />
        </label>
        <Button variant="outline" type="submit" disabled={busy}>
          Adicionar
        </Button>
      </form>
      {domains.isPending ? (
        <LoadingState rows={2} />
      ) : domains.isError ? (
        <ErrorState error={domains.error} retry={() => void domains.refetch()} />
      ) : (
        <List>
          <List.Body asChild>
            <ul className="m-0 grid list-none gap-2 p-0 [&_li]:flex [&_li]:flex-wrap [&_li]:items-center [&_li]:gap-2 [&_li]:border-t [&_li]:border-border [&_li]:py-3 [&_li]:break-words [&_span]:text-xs [&_span]:text-primary [&_p]:basis-full [&_code]:basis-full">
              {domains.data.map((domain) => (
                <List.Item asChild key={domain.id}>
                  <li key={domain.id}>
                    <strong>{domain.hostname}</strong>
                    <span>{domain.verifiedAt ? 'Verificado' : 'Aguardando DNS'}</span>
                    {!domain.verifiedAt && (
                      <>
                        <p>
                          Crie o registro TXT <code>_almach.{domain.hostname}</code> com o valor
                          abaixo.
                        </p>
                        <code>{domain.challenge}</code>
                      </>
                    )}
                    <div className="ml-auto">
                      <List.Actions id={domain.id}>
                        {!domain.verifiedAt && (
                          <List.Action disabled={busy} onSelect={() => void verify(domain.id)}>
                            <Globe aria-hidden="true" /> Verificar DNS
                          </List.Action>
                        )}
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
