import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function updateCompany<T = unknown>(id: string, data: unknown, config?: AxiosRequestConfig) {
  return api.patch<T>('/companies/' + id, data, config);
}
export function archiveCompany(id: string) {
  return api.delete<void>('/companies/' + id);
}
export function createCompany<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/companies', data, config);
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
