import { prisma } from '../lib/prisma.js';
import type { SettlementStatus } from '../domain/statuses.js';
import { AppError } from '../utils/AppError.js';

type SettlementWithMerchant = {
  id: string;
  amount: { toString(): string };
  status: SettlementStatus;
  merchantId: string;
  createdAt: Date;
  merchant: {
    id: string;
    name: string;
    status: string;
  };
};

export async function getSettlements() {
  const settlements = await prisma.settlement.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      merchant: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
    },
  });

  return settlements.map((settlement: SettlementWithMerchant) => ({
    ...settlement,
    amount: Number(settlement.amount),
    createdAt: settlement.createdAt.toISOString(),
  }));
}

export async function createSettlement(data: {
  amount: number;
  status?: SettlementStatus;
  merchantId: string;
}) {
  const merchant = await prisma.merchant.findUnique({ where: { id: data.merchantId } });

  if (!merchant) {
    throw new AppError('Merchant not found', 404);
  }

  const settlement = await prisma.settlement.create({
    data: {
      amount: data.amount,
      status: data.status ?? 'PENDING',
      merchantId: data.merchantId,
    },
    include: {
      merchant: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
    },
  });

  return serializeSettlement(settlement);
}

export async function updateSettlement(
  settlementId: string,
  data: { amount?: number; status?: SettlementStatus },
) {
  const existingSettlement = await prisma.settlement.findUnique({
    where: { id: settlementId },
  });

  if (!existingSettlement) {
    throw new AppError('Settlement not found', 404);
  }

  const settlement = await prisma.settlement.update({
    where: { id: settlementId },
    data: {
      amount: data.amount,
      status: data.status,
    },
    include: {
      merchant: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
    },
  });

  return serializeSettlement(settlement);
}

export async function deleteSettlement(settlementId: string) {
  const existingSettlement = await prisma.settlement.findUnique({
    where: { id: settlementId },
  });

  if (!existingSettlement) {
    throw new AppError('Settlement not found', 404);
  }

  await prisma.settlement.delete({ where: { id: settlementId } });
}

function serializeSettlement(settlement: SettlementWithMerchant) {
  return {
    ...settlement,
    amount: Number(settlement.amount),
    createdAt: settlement.createdAt.toISOString(),
  };
}
