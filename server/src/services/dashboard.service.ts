import { prisma } from '../lib/prisma.js';

export async function getDashboardSummary() {
  const [merchantCount, transactionCount, successfulTransactions, transactionAggregate, recentTransactions] =
    await Promise.all([
      prisma.merchant.count(),
      prisma.transaction.count(),
      prisma.transaction.count({ where: { status: 'SUCCESS' } }),
      prisma.transaction.aggregate({
        _sum: { amount: true },
      }),
      prisma.transaction.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          merchant: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ]);

  const revenue = Number(transactionAggregate._sum.amount ?? 0);
  const successRate = transactionCount === 0 ? 0 : (successfulTransactions / transactionCount) * 100;

  const revenueTrend = [
    { label: 'Mon', value: 12800 },
    { label: 'Tue', value: 14600 },
    { label: 'Wed', value: 13200 },
    { label: 'Thu', value: 16550 },
    { label: 'Fri', value: 17100 },
    { label: 'Sat', value: 14150 },
    { label: 'Sun', value: 18900 },
  ];

  const paymentMix = [
    { label: 'Card', value: 62 },
    { label: 'Bank', value: 24 },
    { label: 'Wallet', value: 14 },
  ];

  return {
    stats: {
      totalMerchants: merchantCount,
      totalTransactions: transactionCount,
      totalRevenue: revenue,
      successRate: Number(successRate.toFixed(2)),
    },
    recentTransactions: recentTransactions.map((transaction: { amount: { toString(): string }; createdAt: Date } & typeof recentTransactions[number]) => ({
      ...transaction,
      amount: Number(transaction.amount),
      createdAt: transaction.createdAt.toISOString(),
    })),
    charts: {
      revenueTrend,
      paymentMix,
    },
  };
}
