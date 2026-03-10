import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactions.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionFiltersSchema,
} from '../validators/entities.js';

const router = Router();

router.use(authMiddleware);

// For GET endpoints with query params, note we can also use validateRequest 
// if we tweak our wrapper to look inside req.query
router.get('/', validateRequest(transactionFiltersSchema), getTransactions);
router.get('/:id', getTransactionById);
router.post('/', validateRequest(createTransactionSchema), createTransaction);
router.patch('/:id', validateRequest(updateTransactionSchema), updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
