'use client';
import { createContext, useContext } from 'react';
import { type Company, type Session } from '@/api';

export type Workspace = {
  session: Session;
  company: Company;
  can: (permission: string) => boolean;
  feature: (feature: string) => boolean;
  selectCompany: (id: string) => Promise<void>;
};
export const WorkspaceContext = createContext<Workspace | null>(null);

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('Selecione uma empresa para continuar.');
  return workspace;
}

export function hasPermission(session: Session, permission: string) {
  return session.permissions.includes(permission) || session.permissions.includes('*');
}
