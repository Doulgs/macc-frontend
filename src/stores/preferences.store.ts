'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Preferences = {
  theme: 'light' | 'dark' | 'system';
  collapsed: boolean;
  sidebarManual: boolean;
  workspaces: Record<string, string>;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleCollapsed: (current?: boolean) => void;
  chooseWorkspace: (accountId: string, workspaceId: string) => void;
};
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      theme: 'system',
      collapsed: false,
      sidebarManual: false,
      workspaces: {},
      setTheme: (theme) => set({ theme }),
      toggleCollapsed: (current) =>
        set((state) => ({
          collapsed: !(current ?? state.collapsed),
          sidebarManual: true,
        })),
      chooseWorkspace: (accountId, workspaceId) =>
        set((state) => ({
          workspaces: { ...state.workspaces, [accountId]: workspaceId },
        })),
    }),
    { name: 'mirach-interface', skipHydration: true },
  ),
);
