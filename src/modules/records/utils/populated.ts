import { type Filters } from '../types/resource-screen.types';

export function populated(filters: Filters) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}
