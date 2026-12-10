'use client';

import { useRouter } from 'next/navigation';
import { EmptyState } from '@/components/ui/feedback';
import { useRefreshWorkspace, useWorkspace } from '@/contexts/workspace';
import { WorkspaceEditor } from '../components/workspace-editor';

export function OrganizationScreen() {
  const { workspace, can } = useWorkspace();
  const refresh = useRefreshWorkspace();
  const router = useRouter();

  if (!can('workspaces.manage')) {
    return <EmptyState title="Acesso restrito" />;
  }

  return (
    <WorkspaceEditor
      key={workspace.id}
      workspace={workspace}
      onClose={() => router.replace('/dashboard')}
      onSave={async () => {
        await refresh();
        router.replace('/dashboard');
      }}
    />
  );
}
