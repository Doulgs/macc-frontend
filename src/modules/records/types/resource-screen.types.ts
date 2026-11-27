import { type ResourceFormProps } from './resource-form.types';

export type Editor = Omit<ResourceFormProps, 'onClose'>;

export type Filters = {
  q: string;
  status: string;
  startDate: string;
  endDate: string;
  type: string;
  financialAccountId: string;
  categoryId: string;
};
