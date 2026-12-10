'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getScoped, scopedQueryKey } from '@/api';
import { useWorkspace } from '@/contexts/workspace/workspace-context';
export function useScopedQuery<T>(
  path: string,
  params?: object,
  options: { enabled?: boolean } = {},
) {
  const { session, workspace } = useWorkspace();
  return useQuery({
    queryKey: scopedQueryKey(session.account.id, workspace.id, session.user.id, path, params),
    queryFn: getScoped<T>(path, workspace.id, params),
    enabled: options.enabled,
  });
}

export function useRefreshWorkspace() {
  const { session, workspace } = useWorkspace();
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['scope', session.account.id, workspace.id] }),
      client.invalidateQueries({ queryKey: ['session'] }),
    ]);
  };
}
