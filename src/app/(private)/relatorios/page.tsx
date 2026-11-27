import { ReportsScreen } from "@/modules/dashboard";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  return <ReportsScreen query={query} key={JSON.stringify(query)} />;
}
