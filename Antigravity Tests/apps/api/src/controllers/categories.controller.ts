import { Request, Response } from 'express';
import { CategoriesService } from '../services/categories.service.js';
import { createCategorySchema } from '../validators/entities.js';
import { catchAsync } from '../lib/catchAsync.js';

export const getCategories = catchAsync(async (req: Request, res: Response) => {
  const categories = await CategoriesService.getCategories(req.user!.userId);
  res.json({ success: true, data: categories });
});

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const category = await CategoriesService.createCategory(req.user!.userId, data);
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const category = await CategoriesService.updateCategory(req.user!.userId, req.params.id as string, data);
  res.json({ success: true, data: category });
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  await CategoriesService.deleteCategory(req.user!.userId, req.params.id as string);
  res.json({ success: true, data: { message: 'Category deleted' } });
});
