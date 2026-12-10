import { notFound } from 'next/navigation';
import { MovementsScreen } from './movements-screen';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ vista?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { vista = [] } = await params;
  if (vista.length > 1) notFound();
  return <MovementsScreen view={vista[0] ?? ''} query={await searchParams} />;
}
