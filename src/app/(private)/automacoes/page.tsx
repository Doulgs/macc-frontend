import type { Metadata } from "next";
import { WorkflowsScreen } from "@/modules/workflows";

export const metadata: Metadata = { title: "Automações" };

export default function WorkflowsPage() {
  return <WorkflowsScreen />;
}
