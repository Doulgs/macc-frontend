import axios from 'axios';
import type { Problem } from '@/types/api';
export function errorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function errorMessage(error: unknown) {
  if (axios.isAxiosError<Problem>(error)) {
    const response = error.response;
    if (response?.status === 403)
      return response.data?.detail ?? 'Você não tem permissão para esta ação.';
    if (response?.status === 404) return response.data?.detail ?? 'Recurso não encontrado.';
    return (
      response?.data?.detail ??
      response?.data?.title ??
      'Não foi possível acessar o serviço. Tente novamente.'
    );
  }
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
}

export function errorFields(error: unknown) {
  return axios.isAxiosError<Problem>(error) ? (error.response?.data?.fieldErrors ?? {}) : {};
}

export function errorTraceId(error: unknown) {
  if (!axios.isAxiosError<Problem>(error)) return undefined;
  const trace = error.response?.data?.traceId ?? error.response?.headers?.['x-correlation-id'];
  return typeof trace === 'string' && /^[a-z0-9-]{8,64}$/i.test(trace) ? trace : undefined;
}
