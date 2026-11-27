import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function markNotificationRead<T = unknown>(
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.post<T>(`/notifications/${id}/read`, data, config);
}
