'use client';
import { unlockPlatform, logoutPlatform } from '../services/platform.service';
import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Tabs } from 'radix-ui';
import { Building2, Globe2, LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { errorMessage, errorStatus, getScoped, type Session } from '@/api';
import { BrandMark, useBranding } from '@/modules/branding';
import { Field } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { PageHeading } from '@/components/layout/page-heading';
import { Brands } from '../components/brands';
import { Accounts } from '../components/accounts';

export function PlatformScreen() {
  const branding = useBranding();
  const cache = useQueryClient();
  const router = useRouter();
  const session = useQuery({
    queryKey: ['session', 'platform'],
    queryFn: getScoped<Session>('/auth/me'),
    retry: false,
  });
  const [grant, setGrant] = useState('');
  const [expires, setExpires] = useState(0);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [section, setSection] = useState<'brands' | 'accounts'>('brands');

  useEffect(() => {
    if (!expires) return;
    const timer = window.setTimeout(
      () => {
        setGrant('');
        cache.removeQueries({ queryKey: ['platform'] });
      },
      Math.max(0, expires - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [expires, cache]);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await unlockPlatform<{ grant: string; expiresIn: number }>({ code });
      setGrant(data.grant);
      setExpires(Date.now() + data.expiresIn * 1000);
      setCode('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await logoutPlatform();
    } catch (err) {
      toast.error(errorMessage(err));
      return;
    }
    await cache.cancelQueries();
    cache.clear();
    setGrant('');
    router.replace('/login');
  }

  return (
    <div className="product min-h-svh bg-background text-foreground">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-5 py-3 [&_.brand-lockup_small]:text-muted-foreground">
        <BrandMark branding={branding} />
        {session.data && (
          <Button variant="ghost" onClick={() => void logout()}>
            <LogOut size={17} /> Sair
          </Button>
        )}
      </header>
      <main className="mx-auto w-full max-w-[1280px] p-4 sm:p-6 lg:p-8">
        <PageHeading
          eyebrow="Operação HourTech"
          title="Console da plataforma"
          subtitle="Gerencie marcas, domínios e recursos das contas."
        />
        {session.isPending ? (
          <LoadingState rows={3} />
        ) : session.isError && errorStatus(session.error) !== 401 ? (
          <ErrorState error={session.error} retry={() => void session.refetch()} />
        ) : session.data?.account.slug !== 'almach-platform' ? (
          <EmptyState
            title="Acesso da plataforma"
            detail="Entre com a conta técnica para continuar."
            action={
              <Button asChild>
                <Link href="/login">Ir para login</Link>
              </Button>
            }
          />
        ) : !grant ? (
          <form
            className="mx-auto my-6 grid max-w-[440px] content-start gap-4 rounded-2xl bg-card p-6 shadow-card [&>svg]:text-primary [&_h2]:text-lg [&_p]:text-sm [&_p]:text-muted-foreground"
            onSubmit={unlock}
          >
            <LockKeyhole size={23} aria-hidden />
            <h2>Confirme sua identidade</h2>
            <p>Digite o código de seis dígitos do seu aplicativo autenticador.</p>
            <Field label="Código de verificação">
              {(props) => (
                <div className="otp-input relative [&_input]:absolute [&_input]:inset-0 [&_input]:z-10 [&_input]:w-full [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-transparent [&_input]:caret-transparent [&_input]:outline-none [&_input]:selection:bg-transparent [&:focus-within_[data-active=true]]:outline-2 [&:focus-within_[data-active=true]]:outline-ring">
                  <input
                    {...props}
                    name="mfa-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, ''))}
                  />
                  <div
                    className="otp-slots grid grid-cols-6 gap-1.5 [&_span]:grid [&_span]:h-11 [&_span]:place-items-center [&_span]:rounded-lg [&_span]:border [&_span]:border-control-border [&_span]:bg-card [&_span]:font-semibold"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 6 }, (_, index) => (
                      <span key={index} data-active={index === Math.min(code.length, 5)}>
                        {code[index] ?? '·'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Field>
            {error && (
              <p className="field-error text-xs leading-5 text-danger" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" disabled={code.length !== 6 || busy}>
              <ShieldCheck size={16} /> Desbloquear console
            </Button>
          </form>
        ) : (
          <Tabs.Root
            value={section}
            onValueChange={(value) => setSection(value === 'accounts' ? 'accounts' : 'brands')}
          >
            <Tabs.List
              className="tabs mb-5 flex w-fit flex-wrap gap-1 rounded-xl bg-card p-1 [&_button]:min-h-10 [&_button]:rounded-lg [&_button]:px-3 [&_button]:text-sm [&_button[data-state=active]]:bg-accent [&_button[data-state=active]]:text-accent-foreground"
              aria-label="Seções da plataforma"
            >
              <Tabs.Trigger value="brands">
                <Globe2 size={16} /> Marcas e domínios
              </Tabs.Trigger>
              <Tabs.Trigger value="accounts">
                <Building2 size={16} /> Contas e recursos
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="brands">
              <Brands grant={grant} />
            </Tabs.Content>
            <Tabs.Content value="accounts">
              <Accounts grant={grant} />
            </Tabs.Content>
          </Tabs.Root>
        )}
      </main>
    </div>
  );
}
