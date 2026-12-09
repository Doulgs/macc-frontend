'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Preferences = {
  theme: 'light' | 'dark' | 'system';
  collapsed: boolean;
  sidebarManual: boolean;
  companies: Record<string, string>;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleCollapsed: (current?: boolean) => void;
  chooseCompany: (accountId: string, companyId: string) => void;
};
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      theme: 'system',
      collapsed: false,
      sidebarManual: false,
      companies: {},
      setTheme: (theme) => set({ theme }),
      toggleCollapsed: (current) =>
        set((state) => ({
          collapsed: !(current ?? state.collapsed),
          sidebarManual: true,
        })),
      chooseCompany: (accountId, companyId) =>
        set((state) => ({
          companies: { ...state.companies, [accountId]: companyId },
        })),
    }),
    { name: 'mirach-interface', skipHydration: true },
  ),
);
