import { z } from 'zod';

export const createAccountSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(100),
  type: z.enum(['checking', 'savings', 'credit_card', 'cash', 'investment']),
  balance: z.number().finite(),
  currency: z.string().length(3, 'Currency must be a 3-letter code').default('USD'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').default('#6366f1'),
  icon: z.string().min(1).default('wallet'),
});

export const updateAccountSchema = createAccountSchema.partial();

export const createTransactionSchema = z.object({
  accountId: z.string().uuid(),
  categoryId: z.string().uuid(),
  type: z.enum(['income', 'expense', 'transfer']),
  amount: z.number().positive('Amount must be positive'),
  transactionDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  description: z.string().min(1, 'Description is required').max(500),
  notes: z.string().max(1000).optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export const transactionFiltersSchema = z.object({
  accountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  type: z.enum(['income', 'expense', 'transfer']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const createCategorySchema = z.object({
  name: z.string().min(1).max(50),
  icon: z.string().min(1).default('tag'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366f1'),
  type: z.enum(['income', 'expense']),
});

export const createGoalSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  targetAmount: z.number().positive(),
  targetDate: z.string(),
  icon: z.string().min(1).default('target'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366f1'),
});

export const createBudgetSchema = z.object({
  categoryId: z.string().uuid(),
  limitAmount: z.number().positive(),
  period: z.enum(['monthly', 'weekly']),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type TransactionFiltersInput = z.infer<typeof transactionFiltersSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
