import type {
  CreateMerchantInput,
  CreateSettlementInput,
  CreateTransactionInput,
  DashboardSummary,
  Merchant,
  Settlement,
  Transaction,
  UpdateSettlementInput,
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

interface ApiEnvelope<T> {
  data: T;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Request failed' } }));
    throw new Error(error.error?.message ?? 'Request failed');
  }

  if (response.status === 204) {
    return null as T;
  }

  const payload = (await response.json()) as ApiEnvelope<T>;
  return payload.data;
}

export const api = {
  getDashboardSummary: () => request<DashboardSummary>('/dashboard-summary'),
  getMerchants: () => request<Merchant[]>('/merchants'),
  getTransactions: () => request<Transaction[]>('/transactions'),
  getSettlements: () => request<Settlement[]>('/settlements'),
  createMerchant: (payload: CreateMerchantInput) =>
    request<Merchant>('/merchants', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createTransaction: (payload: CreateTransactionInput) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createSettlement: (payload: CreateSettlementInput) =>
    request<Settlement>('/settlements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSettlement: (settlementId: string, payload: UpdateSettlementInput) =>
    request<Settlement>(`/settlements/${settlementId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteSettlement: async (settlementId: string) => {
    await request<null>(`/settlements/${settlementId}`, {
      method: 'DELETE',
    });
  },
};
