import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  deleteAccount,
} from '../controllers/accounts.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createAccountSchema, updateAccountSchema } from '../validators/entities.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getAccounts);
router.get('/:id', getAccountById);
router.post('/', validateRequest(createAccountSchema), createAccount);
router.patch('/:id', validateRequest(updateAccountSchema), updateAccount);
router.delete('/:id', deleteAccount);

export default router;
