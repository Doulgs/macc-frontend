import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function updateWorkspace<T = unknown>(id: string, data: unknown, config?: AxiosRequestConfig) {
  return api.patch<T>('/workspaces/' + id, data, config);
}
export function deleteWorkspace(id: string) {
  return api.delete<void>('/workspaces/' + id);
}
export function createWorkspace<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/workspaces', data, config);
}
export function createInvitation<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/invitations', data, config);
}
export function updateMembership<T = unknown>(
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.patch<T>('/memberships/' + id, data, config);
}
