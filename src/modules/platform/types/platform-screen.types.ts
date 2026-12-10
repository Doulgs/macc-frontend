export type Brand = {
  id: string;
  name: string;
  slug: string;
  primaryDomain: string;
  verifiedDomain: boolean;
  primaryColor: string;
  logoUrl?: string;
};

export type Domain = {
  id: string;
  hostname: string;
  verifiedAt?: string;
  challenge?: string;
};

export type Account = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
  planCode: string;
};

export type Feature = {
  featureKey: string;
  enabled: boolean;
  limits: { maxWorkspaces?: number; maxSeats?: number };
};
