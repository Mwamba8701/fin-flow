import { Router } from 'express';
import { dashboardSummary } from '../controllers/dashboard.controller.js';
import { listMerchants, addMerchant } from '../controllers/merchant.controller.js';
import { listTransactions, addTransaction } from '../controllers/transaction.controller.js';
import {
	addSettlement,
	editSettlement,
	listSettlements,
	removeSettlement,
} from '../controllers/settlement.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const apiRouter = Router();

apiRouter.get('/dashboard-summary', asyncHandler(dashboardSummary));
apiRouter.get('/merchants', asyncHandler(listMerchants));
apiRouter.post('/merchants', asyncHandler(addMerchant));
apiRouter.get('/transactions', asyncHandler(listTransactions));
apiRouter.post('/transactions', asyncHandler(addTransaction));
apiRouter.get('/settlements', asyncHandler(listSettlements));
apiRouter.post('/settlements', asyncHandler(addSettlement));
apiRouter.patch('/settlements/:id', asyncHandler(editSettlement));
apiRouter.delete('/settlements/:id', asyncHandler(removeSettlement));
