import { prisma } from '../lib/prisma.js';
import type { MerchantStatus } from '../domain/statuses.js';

type MerchantWithCounts = {
  id: string;
  name: string;
  status: MerchantStatus;
  createdAt: Date;
  _count: {
    transactions: number;
    settlements: number;
  };
};

export async function getMerchants() {
  return prisma.merchant.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          transactions: true,
          settlements: true,
        },
      },
    },
  });
}

export async function createMerchant(data: { name: string; status?: MerchantStatus }) {
  return prisma.merchant.create({
    data: {
      name: data.name,
      status: data.status ?? 'ACTIVE',
    },
  });
}

export function serializeMerchant(merchant: MerchantWithCounts) {
  return {
    ...merchant,
    createdAt: merchant.createdAt.toISOString(),
  };
}
