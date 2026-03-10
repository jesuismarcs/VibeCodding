import { Request, Response } from 'express';
import { AccountsService } from '../services/accounts.service.js';
import { catchAsync } from '../lib/catchAsync.js';

export const getAccounts = catchAsync(async (req: Request, res: Response) => {
  const accounts = await AccountsService.getAccounts(req.user!.userId);
  res.json({ success: true, data: accounts });
});

export const getAccountById = catchAsync(async (req: Request, res: Response) => {
  const account = await AccountsService.getAccountById(req.user!.userId, req.params.id as string);
  res.json({ success: true, data: account });
});

export const createAccount = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const plan = (req as any).userPlan || 'free';
  const account = await AccountsService.createAccount(req.user!.userId, data, plan);
  res.status(201).json({ success: true, data: account });
});

export const updateAccount = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const account = await AccountsService.updateAccount(req.user!.userId, req.params.id as string, data);
  res.json({ success: true, data: account });
});

export const deleteAccount = catchAsync(async (req: Request, res: Response) => {
  await AccountsService.deleteAccount(req.user!.userId, req.params.id as string);
  res.json({ success: true, data: { message: 'Account deleted' } });
});
