import type { ReactNode } from 'react';
export type LayeredCardProps = {
  title: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: 'metric' | 'chart';
  featured?: boolean;
};
