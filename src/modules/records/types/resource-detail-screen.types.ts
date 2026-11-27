import { type ResourceFormProps } from './resource-form.types';

export type Editor = Omit<ResourceFormProps, 'onClose'>;
