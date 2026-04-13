import type { Request, Response } from 'express';
import { z } from 'zod';
import { transactionStatuses } from '../domain/statuses.js';
import { createTransaction, getTransactions } from '../services/transaction.service.js';

const createTransactionSchema = z.object({
  amount: z.number().positive(),
  status: z.enum(transactionStatuses).optional(),
  merchantId: z.string().min(1),
});

export async function listTransactions(_: Request, res: Response) {
  const transactions = await getTransactions();
  res.json({ data: transactions });
}

export async function addTransaction(req: Request, res: Response) {
  const payload = createTransactionSchema.parse(req.body);
  const transaction = await createTransaction(payload);
  res.status(201).json({ data: transaction });
}
