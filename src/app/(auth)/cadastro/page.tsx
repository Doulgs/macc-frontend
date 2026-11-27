import { AuthScreen } from "@/modules/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ workspace?: string; token?: string }> }) {
  const query = await searchParams;
  return <AuthScreen mode="register" workspace={typeof query.workspace === "string" ? query.workspace : undefined} token={typeof query.token === "string" ? query.token : undefined} />;
}
