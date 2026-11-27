import type { Metadata } from "next";
import { NotificationsScreen } from "@/modules/notifications";

export const metadata: Metadata = { title: "Notificações" };

export default function NotificationsPage() {
  return <NotificationsScreen />;
}
