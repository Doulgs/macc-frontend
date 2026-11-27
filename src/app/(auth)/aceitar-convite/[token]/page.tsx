import { AuthScreen } from "@/modules/auth";

export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ workspace?: string }> }) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  return <AuthScreen mode="invite" workspace={typeof query.workspace === "string" ? query.workspace : undefined} token={token} />;
}
