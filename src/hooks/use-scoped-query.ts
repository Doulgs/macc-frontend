'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getScoped, scopedQueryKey } from '@/api';
import { useWorkspace } from '@/contexts/workspace/workspace-context';
export function useScopedQuery<T>(
  path: string,
  params?: object,
  options: { enabled?: boolean } = {},
) {
  const { session, company } = useWorkspace();
  return useQuery({
    queryKey: scopedQueryKey(session.account.id, company.id, session.user.id, path, params),
    queryFn: getScoped<T>(path, company.id, params),
    enabled: options.enabled,
  });
}

export function useRefreshWorkspace() {
  const { session, company } = useWorkspace();
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['scope', session.account.id, company.id] }),
      client.invalidateQueries({ queryKey: ['session'] }),
    ]);
  };
}
