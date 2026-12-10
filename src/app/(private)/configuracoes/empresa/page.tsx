import { CompaniesScreen } from '@/modules/workspaces';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ novo?: string; editar?: string }>;
}) {
  const query = await searchParams;
  return (
    <CompaniesScreen
      startCreating={query.novo === '1'}
      editCompanyId={query.editar}
      key={JSON.stringify(query)}
    />
  );
}
