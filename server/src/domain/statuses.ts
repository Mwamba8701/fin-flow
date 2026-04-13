export const merchantStatuses = ['ACTIVE', 'PENDING', 'INACTIVE'] as const;
export type MerchantStatus = (typeof merchantStatuses)[number];

export const transactionStatuses = ['SUCCESS', 'FAILED', 'PENDING'] as const;
export type TransactionStatus = (typeof transactionStatuses)[number];

export const settlementStatuses = ['PAID', 'PENDING', 'FAILED'] as const;
export type SettlementStatus = (typeof settlementStatuses)[number];