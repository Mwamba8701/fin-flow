import type { Request, Response } from 'express';
import { z } from 'zod';
import { merchantStatuses } from '../domain/statuses.js';
import { createMerchant, getMerchants, serializeMerchant } from '../services/merchant.service.js';

const createMerchantSchema = z.object({
  name: z.string().min(2),
  status: z.enum(merchantStatuses).optional(),
});

export async function listMerchants(_: Request, res: Response) {
  const merchants = await getMerchants();
  res.json({ data: merchants.map(serializeMerchant) });
}

export async function addMerchant(req: Request, res: Response) {
  const payload = createMerchantSchema.parse(req.body);
  const merchant = await createMerchant(payload);
  res.status(201).json({
    data: {
      ...merchant,
      createdAt: merchant.createdAt.toISOString(),
    },
  });
}
