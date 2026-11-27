'use client';
import { getPlatformResource } from '../services/platform.service';
import { useQuery } from '@tanstack/react-query';
import { grantConfig } from '../utils/grant-config';

export function usePlatform<T>(path: string, key: string | undefined, grant: string) {
  return useQuery({
    queryKey: ['platform', path, key],
    queryFn: async ({ signal }) =>
      (await getPlatformResource<T>(path, grantConfig(grant, signal))).data,
    enabled: !!grant && key !== '',
    staleTime: 15_000,
  });
}
