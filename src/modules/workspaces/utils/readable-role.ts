import { roles } from '../constants/workspace-screens.constants';

export function readableRole(value: unknown) {
  if (value === 'OWNER') return 'Proprietário';
  return roles.find((role) => role.value === value)?.label ?? String(value ?? '—');
}
