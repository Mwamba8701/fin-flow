import type { Request, Response } from 'express';
import { getDashboardSummary } from '../services/dashboard.service.js';

export async function dashboardSummary(_: Request, res: Response) {
  const summary = await getDashboardSummary();
  res.json({ data: summary });
}
