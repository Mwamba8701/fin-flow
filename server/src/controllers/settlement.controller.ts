import type { Request, Response } from 'express';
import { z } from 'zod';
import { settlementStatuses } from '../domain/statuses.js';
import {
  createSettlement,
  deleteSettlement,
  getSettlements,
  updateSettlement,
} from '../services/settlement.service.js';

const createSettlementSchema = z.object({
  amount: z.number().positive(),
  status: z.enum(settlementStatuses).optional(),
  merchantId: z.string().min(1),
});

const updateSettlementSchema = z
  .object({
    amount: z.number().positive().optional(),
    status: z.enum(settlementStatuses).optional(),
  })
  .refine((value) => value.amount !== undefined || value.status !== undefined, {
    message: 'Provide at least one field to update',
  });

export async function listSettlements(_: Request, res: Response) {
  const settlements = await getSettlements();
  res.json({ data: settlements });
}

export async function addSettlement(req: Request, res: Response) {
  const payload = createSettlementSchema.parse(req.body);
  const settlement = await createSettlement(payload);
  res.status(201).json({ data: settlement });
}

export async function editSettlement(req: Request, res: Response) {
  const payload = updateSettlementSchema.parse(req.body);
  const settlementId = String(req.params.id);
  const settlement = await updateSettlement(settlementId, payload);
  res.json({ data: settlement });
}

export async function removeSettlement(req: Request, res: Response) {
  const settlementId = String(req.params.id);
  await deleteSettlement(settlementId);
  res.status(204).send();
}
