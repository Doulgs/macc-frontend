import { type ApiRow } from '@/api';

export type Invitation = { id: string; inviteUrl: string; expiresAt: string };

export type Member = ApiRow & {
  fullName?: string;
  email?: string;
  name?: string;
  role?: string;
  companyRole?: string;
  status?: string;
  user?: { fullName?: string; email?: string };
};
