import { isDomainId } from "@/utils/domain-id";
import { type ResourceSpec } from '../types/resource-definitions.types';

import { type Filters } from '../types/resource-screen.types';

export function parseFilters(
  query: Record<string, unknown> | undefined,
  spec: ResourceSpec,
): Filters {
  const value = (key: keyof Filters) =>
    typeof query?.[key] === 'string' ? (query[key] as string) : '';
  const date = (key: 'startDate' | 'endDate') =>
    spec.dateFilter &&
    /^\d{4}-\d{2}-\d{2}$/.test(value(key)) &&
    !Number.isNaN(Date.parse(value(key)))
      ? value(key)
      : '';
  const id = (key: 'financialAccountId' | 'categoryId') =>
    isDomainId(value(key)) ? value(key) : '';
  const startDate = date('startDate');
  const endDate = date('endDate');
  const ordered = !startDate || !endDate || startDate <= endDate;
  return {
    q: value('q').slice(0, 160),
    status: spec.statuses?.some((item) => item.value === value('status')) ? value('status') : '',
    type: spec.typeFilter?.some((item) => item.value === value('type')) ? value('type') : '',
    startDate: ordered ? startDate : '',
    endDate: ordered ? endDate : '',
    financialAccountId: spec.accountFilter ? id('financialAccountId') : '',
    categoryId: spec.categoryFilter ? id('categoryId') : '',
  };
}
