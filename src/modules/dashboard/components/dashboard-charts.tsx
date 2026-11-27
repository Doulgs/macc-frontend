'use client';
import dynamic from 'next/dynamic';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { LoadingState } from '@/components/ui/feedback';

export const OverviewAccountCharts = dynamic(
  () => import('./overview-charts').then((module) => module.OverviewAccountCharts),
  { ssr: false, loading: () => <LoadingState rows={6} /> },
);

export const OverviewTransactionTypes = dynamic(
  () => import('./overview-charts').then((module) => module.OverviewTransactionTypes),
  { ssr: false, loading: () => <LoadingState rows={5} /> },
);

export const OverviewUserRadar = dynamic(
  () => import('./overview-charts').then((module) => module.OverviewUserRadar),
  { ssr: false, loading: () => <LoadingState rows={5} /> },
);

export const OverviewExpensePie = dynamic(
  () => import('./overview-charts').then((module) => module.OverviewExpensePie),
  { ssr: false, loading: () => <LoadingState rows={6} /> },
);

export const CashChart = dynamic(() => import('./cash-chart'), {
  ssr: false,
  loading: () => <LoadingState rows={5} />,
});

export const metrics = [
  {
    key: 'incomeReceived',
    label: 'Receitas recebidas',
    Icon: ArrowDownLeft,
    formula: 'Entradas liquidadas no período, sem transferências.',
  },
  {
    key: 'expensePaid',
    label: 'Despesas pagas',
    Icon: ArrowUpRight,
    formula: 'Saídas liquidadas no período, sem transferências.',
  },
] as const;
