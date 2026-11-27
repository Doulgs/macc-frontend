'use client';
import { useQuery } from '@tanstack/react-query';
import { getScoped, type Branding } from '@/api';
import { defaultBrand } from '../constants/branding.constants';

export function useBranding() {
  const query = useQuery({
    queryKey: ['branding'],
    queryFn: getScoped<Branding>('/public/branding'),
    staleTime: 300_000,
  });
  return query.data ?? defaultBrand;
}
