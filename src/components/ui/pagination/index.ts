'use client';
import { PaginationComponent } from './pagination';
import { PaginationRoot } from './core/pagination-root';
import { PaginationInfo } from './parts/pagination-info';
import { PaginationNavigation } from './parts/pagination-navigation';
import { PaginationPageSize } from './parts/pagination-page-size';
export const Pagination = Object.assign(PaginationComponent, {
  Root: PaginationRoot,
  Info: PaginationInfo,
  Navigation: PaginationNavigation,
  PageSize: PaginationPageSize,
});
export type { PaginationProps } from './core/pagination-types';
