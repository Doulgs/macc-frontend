'use client';
import { createContext, useContext } from 'react';
import { type Workspace, type Session } from '@/api';

export type WorkspaceState = {
  session: Session;
  workspace: Workspace;
  can: (permission: string) => boolean;
  feature: (feature: string) => boolean;
  selectWorkspace: (id: string) => Promise<void>;
};
export const WorkspaceContext = createContext<WorkspaceState | null>(null);

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('Selecione uma empresa para continuar.');
  return workspace;
}

export function hasPermission(session: Session, permission: string) {
  return session.permissions.includes(permission) || session.permissions.includes('*');
}
