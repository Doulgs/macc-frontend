import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function resendVerification<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/auth/resend-verification', data, config);
}
