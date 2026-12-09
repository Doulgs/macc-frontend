import axios from 'axios';
export const api = axios.create({
  baseURL: '/api/bff',
  timeout: 20_000,
  headers: { Accept: 'application/json' },
});
export const companyHeaders = (companyId?: string) =>
  companyId ? { 'X-Company-Id': companyId } : undefined;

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
