export type MerchantStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING';
export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING';
export type SettlementStatus = 'PAID' | 'PENDING' | 'FAILED';

export interface Merchant {
  id: string;
  name: string;
  status: MerchantStatus;
  createdAt: string;
  _count?: {
    transactions: number;
    settlements: number;
  };
}

export interface Transaction {
  id: string;
  amount: number;
  status: TransactionStatus;
  merchantId: string;
  createdAt: string;
  merchant: {
    id: string;
    name: string;
    status?: MerchantStatus;
  };
}

export interface Settlement {
  id: string;
  amount: number;
  status: SettlementStatus;
  merchantId: string;
  createdAt: string;
  merchant: {
    id: string;
    name: string;
    status: MerchantStatus;
  };
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface DashboardSummary {
  stats: {
    totalMerchants: number;
    totalTransactions: number;
    totalRevenue: number;
    successRate: number;
  };
  recentTransactions: Transaction[];
  charts: {
    revenueTrend: ChartPoint[];
    paymentMix: ChartPoint[];
  };
}

export interface CreateMerchantInput {
  name: string;
  status?: MerchantStatus;
}

export interface CreateTransactionInput {
  amount: number;
  status?: TransactionStatus;
  merchantId: string;
}

export interface CreateSettlementInput {
  amount: number;
  status?: SettlementStatus;
  merchantId: string;
}

export interface UpdateSettlementInput {
  amount?: number;
  status?: SettlementStatus;
}
