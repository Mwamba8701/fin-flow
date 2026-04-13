import { prisma } from '../lib/prisma.js';
import type { TransactionStatus } from '../domain/statuses.js';
import { AppError } from '../utils/AppError.js';

type TransactionWithMerchant = {
  id: string;
  amount: { toString(): string };
  status: TransactionStatus;
  merchantId: string;
  createdAt: Date;
  merchant: {
    id: string;
    name: string;
    status: string;
  };
};

export async function getTransactions() {
  const transactions = await prisma.transaction.findMany({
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

  return transactions.map((transaction: TransactionWithMerchant) =>
    serializeTransaction(transaction),
  );
}

export async function createTransaction(data: {
  amount: number;
  status?: TransactionStatus;
  merchantId: string;
}) {
  const merchant = await prisma.merchant.findUnique({ where: { id: data.merchantId } });

  if (!merchant) {
    throw new AppError('Merchant not found', 404);
  }

  const transaction = await prisma.transaction.create({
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

  return serializeTransaction(transaction);
}

export function serializeTransaction(transaction: TransactionWithMerchant) {
  return {
    ...transaction,
    amount: Number(transaction.amount),
    createdAt: transaction.createdAt.toISOString(),
  };
}
