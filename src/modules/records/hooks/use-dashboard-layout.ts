'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { scopedQueryKey } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { getDashboardLayout, saveDashboardLayout } from '../services/dashboard-layout.service';
import type { DashboardLayout, DashboardLayoutResponse } from '../types/dashboard-layout.types';

const saveDelay = 800;

/**
 * Loads the user's saved layout for a dashboard and saves changes after a short pause,
 * so a drag or a sequence of resizes produces a single request.
 */
export function useDashboardLayout(dashboardKey: string) {
  const { workspace, session } = useWorkspace();
  const cache = useQueryClient();
  const accountId = session.account.id;
  const userId = session.user.id;
  const workspaceId = workspace.id;
  const query = useQuery({
    queryKey: scopedQueryKey(accountId, workspaceId, userId, '/dashboards/' + dashboardKey + '/layout'),
    queryFn: ({ signal }) => getDashboardLayout(dashboardKey, workspaceId, signal),
    staleTime: Infinity,
    retry: false,
  });

  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; send: () => void } | undefined>(undefined);
  const flush = useCallback(() => {
    if (!pending.current) return;
    clearTimeout(pending.current.timer);
    const { send } = pending.current;
    pending.current = undefined;
    send();
  }, []);

  const save = useCallback((layout: DashboardLayout) => {
    if (pending.current) clearTimeout(pending.current.timer);
    const send = () => {
      saveDashboardLayout(dashboardKey, workspaceId, layout)
        .then((saved) => cache.setQueryData<DashboardLayoutResponse>(
          scopedQueryKey(accountId, workspaceId, userId, '/dashboards/' + dashboardKey + '/layout'), saved))
        .catch(() => {
          // The layout stays applied for this visit; the next change tries to save again.
        });
    };
    pending.current = { timer: setTimeout(() => { pending.current = undefined; send(); }, saveDelay), send };
  }, [cache, dashboardKey, workspaceId, accountId, userId]);

  // Leaving the page must not drop the last change.
  useEffect(() => flush, [flush]);

  return {
    layout: query.data?.layout ?? null,
    /** False while the saved layout is loading; a failed request counts as loaded, with the default layout. */
    ready: !query.isPending,
    save,
  };
}
