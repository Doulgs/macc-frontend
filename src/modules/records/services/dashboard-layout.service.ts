import { api, workspaceHeaders } from '@/api';
import type { DashboardLayout, DashboardLayoutResponse } from '../types/dashboard-layout.types';

const layoutPath = (dashboardKey: string) => '/dashboards/' + dashboardKey + '/layout';

export async function getDashboardLayout(dashboardKey: string, workspaceId: string, signal?: AbortSignal) {
  return (await api.get<DashboardLayoutResponse>(layoutPath(dashboardKey), { headers: workspaceHeaders(workspaceId), signal })).data;
}

export async function saveDashboardLayout(dashboardKey: string, workspaceId: string, layout: DashboardLayout) {
  return (await api.put<DashboardLayoutResponse>(layoutPath(dashboardKey), { layout }, { headers: workspaceHeaders(workspaceId) })).data;
}
