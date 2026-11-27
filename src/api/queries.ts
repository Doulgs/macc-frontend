import type { QueryFunctionContext } from '@tanstack/react-query';
import { api, companyHeaders } from './client';

export function getScoped<T>(path: string, companyId?: string, params?: object) {
  return async ({ signal }: Pick<QueryFunctionContext, 'signal'>) =>
    (await api.get<T>(path, { headers: companyHeaders(companyId), params, signal })).data;
}
