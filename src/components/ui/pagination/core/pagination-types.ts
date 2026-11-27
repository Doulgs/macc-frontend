import type { ComponentPropsWithoutRef } from 'react';
import type { buildPagination } from '../utils/build-pagination';
export type PaginationProps = Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> & {
  page: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  disabled?: boolean;
  itemLabel?: string;
  pageRangeDisplayed?: number;
};
export type PaginationContextValue = ReturnType<typeof buildPagination> & {
  disabled: boolean;
  itemLabel: string;
  goToPage: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions: number[];
};
