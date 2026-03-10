import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categories.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createCategorySchema } from '../validators/entities.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getCategories);
router.post('/', validateRequest(createCategorySchema), createCategory);
router.patch('/:id', validateRequest(createCategorySchema.partial()), updateCategory);
router.delete('/:id', deleteCategory);

export default router;
