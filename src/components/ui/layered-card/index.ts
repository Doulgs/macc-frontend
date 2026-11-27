'use client';
import { CardRoot } from './core/card-root';
import { CardHeader } from './parts/card-header';
import { CardBody } from './parts/card-body';
import { CardFooter } from './parts/card-footer';
export const Card = Object.assign(CardRoot, {
  Root: CardRoot,
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
});
export { LayeredCard, MetricCard, ChartCard } from './integrations/legacy-card';
export type { LayeredCardProps } from './core/card-types';
