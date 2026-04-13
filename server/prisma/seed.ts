import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.transaction.deleteMany();
  await prisma.settlement.deleteMany();
  await prisma.merchant.deleteMany();

  const merchants = await prisma.$transaction([
    prisma.merchant.create({
      data: { name: 'JamboPay Stores', status: 'ACTIVE' },
    }),
    prisma.merchant.create({
      data: { name: 'Nairobi Fresh Mart', status: 'ACTIVE' },
    }),
    prisma.merchant.create({
      data: { name: 'Savanna Digital', status: 'PENDING' },
    }),
    prisma.merchant.create({
      data: { name: 'Umoja Supermarket', status: 'INACTIVE' },
    }),
  ]);

  const now = new Date();

  const transactionPayload = [
    { amount: 124055, status: 'SUCCESS', merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2) },
    { amount: 89999, status: 'SUCCESS', merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6) },
    { amount: 32010, status: 'FAILED', merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 10) },
    { amount: 540000, status: 'SUCCESS', merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 16) },
    { amount: 219975, status: 'PENDING', merchantId: merchants[3].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 20) },
    { amount: 76030, status: 'SUCCESS', merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 28) },
    { amount: 147580, status: 'SUCCESS', merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 40) },
    { amount: 62040, status: 'FAILED', merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 50) },
  ];

  await prisma.transaction.createMany({
    data: transactionPayload,
  });

  const settlementPayload = [
    { amount: 390000, status: 'PAID', merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24) },
    { amount: 188050, status: 'PAID', merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48) },
    { amount: 122075, status: 'PENDING', merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 72) },
    { amount: 64015, status: 'FAILED', merchantId: merchants[3].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 96) },
  ];

  await prisma.settlement.createMany({
    data: settlementPayload,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Seed failed', error);
    await prisma.$disconnect();
    process.exit(1);
  });
