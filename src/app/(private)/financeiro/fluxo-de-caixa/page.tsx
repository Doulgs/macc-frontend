import { DashboardScreen } from "@/modules/dashboard";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <DashboardScreen query={await searchParams} cashflow />;
}
