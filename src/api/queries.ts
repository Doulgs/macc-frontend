import type { QueryFunctionContext } from '@tanstack/react-query';
import { api, workspaceHeaders } from './client';

export function getScoped<T>(path: string, workspaceId?: string, params?: object) {
  return async ({ signal }: Pick<QueryFunctionContext, 'signal'>) =>
    (await api.get<T>(path, { headers: workspaceHeaders(workspaceId), params, signal })).data;
}
