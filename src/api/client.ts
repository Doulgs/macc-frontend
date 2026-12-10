import axios from 'axios';
export const api = axios.create({
  baseURL: '/api/bff',
  timeout: 20_000,
  headers: { Accept: 'application/json' },
});
export const workspaceHeaders = (workspaceId?: string) =>
  workspaceId ? { 'X-Workspace-Id': workspaceId } : undefined;

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      typeof window !== 'undefined' &&
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      const path = error.config?.url ?? '';
      if (!/^\/(?:auth\/(?!me)|invitations\/accept|public\/)/.test(path)) {
        window.dispatchEvent(new Event('hourtech-session-expired'));
      }
    }
    return Promise.reject(error);
  },
);
