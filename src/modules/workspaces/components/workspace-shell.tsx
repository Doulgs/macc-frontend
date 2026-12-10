'use client';

import { isDomainId } from "@/utils/domain-id";
import { logout as logoutSession } from '@/modules/auth';
import { Button } from '@/components/ui/button';
import { ModalProvider } from '@/components/ui/dialog';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/feedback';
import { errorStatus, getScoped, type Session } from '@/api';
import { BrandMark, brandStyle, useBranding } from '@/modules/branding';
import { usePreferences } from '@/stores/preferences.store';
import { WorkspaceContext, hasPermission } from '@/contexts/workspace';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Frame } from './frame';

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const branding = useBranding();
  const [hydrated, setHydrated] = useState<{ inviteWorkspace?: string } | null>(null);
  const ready = hydrated !== null;
  const [requested, setRequested] = useState<{ account: string; id: string }>();
  const saved = usePreferences((state) => state.workspaces);
  const choose = usePreferences((state) => state.chooseWorkspace);
  const bootstrap = useQuery({
    queryKey: ['session', 'current'],
    queryFn: getScoped<Session>('/auth/me'),
    enabled: ready,
  });
  const account = bootstrap.data?.account.id;
  const workspaces = bootstrap.data?.workspaces ?? [];
  const selected =
    account && requested?.account === account
      ? requested.id
      : (hydrated?.inviteWorkspace ?? (account && saved[account]));
  const workspace =
    workspaces.find((item) => item.id === selected) ??
    workspaces.find((item) => item.id === bootstrap.data?.activeWorkspaceId) ??
    workspaces[0];
  const scoped = useQuery({
    queryKey: ['session', account, workspace?.id],
    queryFn: getScoped<Session>('/auth/me', workspace?.id),
    enabled: !!account && !!workspace,
  });

  useEffect(() => {
    void Promise.resolve(usePreferences.persist.rehydrate()).finally(() => {
      const invitation = new URLSearchParams(window.location.search).get('empresa');
      setHydrated({
        inviteWorkspace: invitation && isDomainId(invitation) ? invitation : undefined,
      });
    });
  }, []);

  useEffect(() => {
    if (account && workspace?.id === hydrated?.inviteWorkspace && workspace?.id)
      choose(account, workspace.id);
  }, [account, workspace?.id, hydrated?.inviteWorkspace, choose]);

  useEffect(() => {
    const expired = errorStatus(bootstrap.error) === 401 || errorStatus(scoped.error) === 401;
    function onExpired() {
      void queryClient.cancelQueries();
      queryClient.clear();
      router.replace('/login');
    }
    if (expired) onExpired();
    window.addEventListener('mirach-session-expired', onExpired);
    return () => window.removeEventListener('mirach-session-expired', onExpired);
  }, [bootstrap.error, scoped.error, queryClient, router]);

  async function selectWorkspace(id: string) {
    if (!account || id === workspace?.id) return;
    await queryClient.cancelQueries({ queryKey: ['scope', account] });
    queryClient.removeQueries({ queryKey: ['scope', account] });
    queryClient.removeQueries({ queryKey: ['session', account] });
    choose(account, id);
    setRequested({ account, id });
    const { pathname, search } = window.location;
    const isDetail = isDomainId(pathname.split('/').at(-1));
    if (search || isDetail)
      router.replace(isDetail ? pathname.slice(0, pathname.lastIndexOf('/')) : pathname, { scroll: false });
  }

  async function signOut() {
    try {
      await logoutSession();
    } catch {
      toast.error('A API não confirmou a revogação da sessão.');
    } finally {
      await queryClient.cancelQueries();
      queryClient.clear();
      router.replace('/login');
    }
  }

  if (!ready || bootstrap.isPending || (workspace && scoped.isPending)) {
    return (
      <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
        <BrandMark branding={branding} />
        <LoadingState rows={3} />
      </main>
    );
  }
  if (bootstrap.isError)
    return (
      <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
        <ErrorState error={bootstrap.error} retry={() => void bootstrap.refetch()} />
      </main>
    );
  if (scoped.isError)
    return (
      <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
        <ErrorState error={scoped.error} retry={() => void scoped.refetch()} />
        {workspaces
          .filter((item) => item.id !== workspace?.id)
          .map((item) => (
            <Button key={item.id} variant="outline" onClick={() => void selectWorkspace(item.id)}>
              {item.tradeName || item.legalName}
            </Button>
          ))}
        <Button variant="ghost" onClick={() => void signOut()}>
          Sair
        </Button>
      </main>
    );

  const session = scoped.data ?? bootstrap.data;
  const can = (permission: string) => hasPermission(session, permission);
  const feature = (name: string) =>
    session.features.includes(name) ||
    session.features.includes(name.toUpperCase()) ||
    session.features.includes('*');
  if (!workspace)
    return (
      <main className="center-screen grid min-h-svh place-content-center justify-items-center gap-4 bg-background p-5 text-center [&_h1]:max-w-[28ch] [&_h1]:text-2xl [&_h1]:font-semibold [&_small]:text-muted-foreground [&_.skeleton-stack]:w-[min(68vw,340px)]">
        <EmptyState
          title="Nenhum workspace disponível"
          detail="Peça a um administrador para liberar seu acesso."
          action={
            <Button variant="outline" onClick={() => void signOut()}>
              Sair
            </Button>
          }
        />
      </main>
    );
  return (
    <WorkspaceContext.Provider
      value={{
        session: { ...session, workspaces },
        workspace,
        can,
        feature,
        selectWorkspace,
      }}
    >
      <div className="product min-h-svh bg-background text-foreground" style={brandStyle(branding)}>
        <ModalProvider key={workspace.id}>
          <Frame workspace={workspace} logout={signOut}>
            {children}
          </Frame>
        </ModalProvider>
      </div>
    </WorkspaceContext.Provider>
  );
}
