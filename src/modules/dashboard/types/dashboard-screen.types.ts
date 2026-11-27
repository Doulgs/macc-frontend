export type Summary = {
  currency: string;
  currentBalance: string;
  incomeReceived: string;
  expensePaid: string;
  netCashflow: string;
  openReceivables: string;
  openPayables: string;
  confirmedSales: string;
  previous?: Partial<Omit<Summary, 'previous' | 'balances'>>;
  balances?: { id: string; name: string; balance: string }[];
};

export type Category = {
  categoryId?: string;
  name: string;
  income: string;
  expense: string;
};

export type Alerts = { overduePayables: number; overdueReceivables: number };
