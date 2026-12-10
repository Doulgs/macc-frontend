import type { components } from '@/types/api-contract';
export type ApiPage<T> = {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};
export type ApiRow = { id: string; [key: string]: unknown };
export type Problem = {
  traceId?: string;
  detail?: string;
  title?: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
};
export type DocumentType = components['schemas']['DocumentType'];
export type Workspace = {
  id: string;
  legalName: string;
  tradeName?: string;
  documentType?: DocumentType;
  documentNumber?: string;
  currency: string;
  timezone: string;
  role?: string;
  isPrimary?: boolean;
};
export type Session = {
  user: { id: string; fullName: string; email: string; emailVerifiedAt?: string | null; legalName?: string; tradeName?: string; document?: string; documentType?: DocumentType };
  account: { id: string; name: string; slug: string };
  workspaces: Workspace[];
  activeWorkspaceId?: string;
  permissions: string[];
  features: string[];
  membershipRole: string;
};
export type Branding = { name: string; logoUrl?: string; primaryColor?: string; slug?: string };
type BackendSession = components['schemas']['Session'];
export type Tokens = BackendSession &
  Required<Pick<BackendSession, 'accessToken' | 'refreshToken' | 'accountSlug'>>;
