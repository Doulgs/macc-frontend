import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function submitAuthentication<T = unknown>(
  endpoint: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.post<T>(endpoint, data, config);
}
export function logout() {
  return api.post('/auth/logout');
}
