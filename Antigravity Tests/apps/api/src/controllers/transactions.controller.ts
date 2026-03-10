import { Request, Response } from 'express';
import { TransactionsService } from '../services/transactions.service.js';
import { catchAsync } from '../lib/catchAsync.js';

export const getTransactions = catchAsync(async (req: Request, res: Response) => {
  const filters = req.query as any;
  const result = await TransactionsService.getTransactions(req.user!.userId, filters);
  
  res.json({
    success: true,
    data: result.transactions,
    meta: result.meta,
  });
});

export const getTransactionById = catchAsync(async (req: Request, res: Response) => {
  const transaction = await TransactionsService.getTransactionById(req.user!.userId, req.params.id as string);
  res.json({ success: true, data: transaction });
});

export const createTransaction = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const transaction = await TransactionsService.createTransaction(req.user!.userId, data);
  res.status(201).json({ success: true, data: transaction });
});

export const updateTransaction = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const transaction = await TransactionsService.updateTransaction(req.user!.userId, req.params.id as string, data);
  res.json({ success: true, data: transaction });
});

export const deleteTransaction = catchAsync(async (req: Request, res: Response) => {
  await TransactionsService.deleteTransaction(req.user!.userId, req.params.id as string);
  res.json({ success: true, data: { message: 'Transaction deleted' } });
});
