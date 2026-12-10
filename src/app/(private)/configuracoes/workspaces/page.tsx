import { WorkspacesScreen } from '@/modules/workspaces';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ novo?: string; editar?: string }>;
}) {
  const query = await searchParams;
  return (
    <WorkspacesScreen
      startCreating={query.novo === '1'}
      editWorkspaceId={query.editar}
      key={JSON.stringify(query)}
    />
  );
}
