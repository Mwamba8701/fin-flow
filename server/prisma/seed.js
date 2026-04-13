import { PrismaClient, MerchantStatus, SettlementStatus, TransactionStatus } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
    await prisma.transaction.deleteMany();
    await prisma.settlement.deleteMany();
    await prisma.merchant.deleteMany();
    const merchants = await prisma.$transaction([
        prisma.merchant.create({
            data: { name: 'Apex Commerce', status: MerchantStatus.ACTIVE },
        }),
        prisma.merchant.create({
            data: { name: 'Northwind Retail', status: MerchantStatus.ACTIVE },
        }),
        prisma.merchant.create({
            data: { name: 'Pulse Digital', status: MerchantStatus.PENDING },
        }),
        prisma.merchant.create({
            data: { name: 'Summit Market', status: MerchantStatus.INACTIVE },
        }),
    ]);
    const now = new Date();
    const transactionPayload = [
        { amount: 1240.55, status: TransactionStatus.SUCCESS, merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2) },
        { amount: 899.99, status: TransactionStatus.SUCCESS, merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6) },
        { amount: 320.1, status: TransactionStatus.FAILED, merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 10) },
        { amount: 5400, status: TransactionStatus.SUCCESS, merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 16) },
        { amount: 2199.75, status: TransactionStatus.PENDING, merchantId: merchants[3].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 20) },
        { amount: 760.3, status: TransactionStatus.SUCCESS, merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 28) },
        { amount: 1475.8, status: TransactionStatus.SUCCESS, merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 40) },
        { amount: 620.4, status: TransactionStatus.FAILED, merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 50) },
    ];
    await prisma.transaction.createMany({
        data: transactionPayload,
    });
    const settlementPayload = [
        { amount: 3900, status: SettlementStatus.PAID, merchantId: merchants[0].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24) },
        { amount: 1880.5, status: SettlementStatus.PAID, merchantId: merchants[1].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48) },
        { amount: 1220.75, status: SettlementStatus.PENDING, merchantId: merchants[2].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 72) },
        { amount: 640.15, status: SettlementStatus.FAILED, merchantId: merchants[3].id, createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 96) },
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
