import "gridstack/dist/gridstack.min.css";
import { ResourceDetailScreen } from "@/modules/records";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResourceDetailScreen resource="customers" id={id} key={id} />;
}
