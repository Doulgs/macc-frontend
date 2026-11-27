import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function exportReportFile<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/exports', data, config);
}
