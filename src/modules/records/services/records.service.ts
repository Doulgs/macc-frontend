import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function saveRecord<T = unknown>(
  method: 'post' | 'patch',
  resourcePath: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api[method]<T>(resourcePath, data, config);
}
