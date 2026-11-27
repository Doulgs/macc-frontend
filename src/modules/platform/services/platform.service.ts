import { api } from '@/api';
import type { AxiosRequestConfig } from 'axios';
export function getPlatformResource<T = unknown>(id: string, config?: AxiosRequestConfig) {
  return api.get<T>('/platform/' + id, config);
}
export function unlockPlatform<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/platform/unlock', data, config);
}
export function logoutPlatform<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/auth/logout', data, config);
}
export function updateBrand<T = unknown>(id: string, data: unknown, config?: AxiosRequestConfig) {
  return api.patch<T>('/platform/whitelabels/' + id, data, config);
}
export function createBrand<T = unknown>(data?: unknown, config?: AxiosRequestConfig) {
  return api.post<T>('/platform/whitelabels', data, config);
}
export function addPlatformDomain<T = unknown>(
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.post<T>('/platform/' + id, data, config);
}
export function verifyPlatformDomain<T = unknown>(
  resourcePath: string,
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.post<T>(`/platform/${resourcePath}/${id}/verify`, data, config);
}
export function updatePlatformAccount<T = unknown>(
  id: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.patch<T>('/platform/accounts/' + id, data, config);
}
export function updateAccountFeature<T = unknown>(
  resourcePath: string,
  featureKey: string,
  data: unknown,
  config?: AxiosRequestConfig,
) {
  return api.put<T>(`/platform/${resourcePath}/${featureKey}`, data, config);
}
