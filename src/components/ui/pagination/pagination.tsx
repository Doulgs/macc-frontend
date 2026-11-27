'use client';
import { PaginationRoot } from './core/pagination-root';
import type { PaginationProps } from './core/pagination-types';
import { PaginationInfo } from './parts/pagination-info';
import { PaginationNavigation } from './parts/pagination-navigation';
import { PaginationPageSize } from './parts/pagination-page-size';
export function PaginationComponent({ children, ...props }: PaginationProps) {
  return (
    <PaginationRoot {...props}>
      {children ?? (
        <>
          <PaginationInfo />
          <PaginationNavigation />
          <PaginationPageSize />
        </>
      )}
    </PaginationRoot>
  );
}
