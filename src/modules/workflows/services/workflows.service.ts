import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function updateWorkflow<T = unknown>(
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.patch<T>('/workflows/' + id, data, config);
}
export function createWorkflow<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/workflows', data, config);
}
export function changeWorkflowPublication<T = unknown>(
  id: string,
  action: 'publish' | 'pause',
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.post<T>(`/workflows/${id}/${action}`, data, config);
}
