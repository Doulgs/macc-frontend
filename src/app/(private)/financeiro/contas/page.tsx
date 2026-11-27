import { ResourceScreen } from "@/modules/records";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const { novo } = query;
  return <ResourceScreen resource="accounts" initialCreate={typeof novo === "string" ? novo : undefined} queryFilters={query} key={JSON.stringify(query)} />;
}
