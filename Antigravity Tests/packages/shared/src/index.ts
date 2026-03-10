// ============================================
// FinFlow — Shared Types
// ============================================

// --- Enums ---

export type AccountType = 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type CategoryType = 'income' | 'expense';
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';
export type BudgetPeriod = 'monthly' | 'weekly';
export type GoalStatus = 'active' | 'completed' | 'cancelled';

// --- Core Entities ---

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  currencyDefault: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Category {
  id: string;
  userId?: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  isSystem: boolean;
  sortOrder: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  categoryId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  transactionDate: Date;
  description: string;
  notes?: string;
  transferPairId?: string;
  recurringRuleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringRule {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string;
  frequency: RecurrenceFrequency;
  amount: number;
  description: string;
  startDate: Date;
  endDate?: Date;
  nextOccurrence: Date;
  isActive: boolean;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  limitAmount: number;
  period: BudgetPeriod;
  currentSpent: number;
  year: number;
  month: number;
  createdAt: Date;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  icon: string;
  color: string;
  status: GoalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  id: string;
  transactionId: string;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: Date;
}

// --- API Types ---

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface CreateTransactionRequest {
  accountId: string;
  categoryId: string;
  type: TransactionType;
  amount: number;
  transactionDate: string;
  description: string;
  notes?: string;
}

export interface CreateAccountRequest {
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
}

export interface CreateGoalRequest {
  name: string;
  description?: string;
  targetAmount: number;
  targetDate: string;
  icon: string;
  color: string;
}

export interface CreateBudgetRequest {
  categoryId: string;
  limitAmount: number;
  period: BudgetPeriod;
}

export interface TransactionFilters {
  accountId?: string;
  categoryId?: string;
  type?: TransactionType;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

// --- Dashboard Types ---

export interface DashboardSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  topCategories: { category: Category; total: number }[];
  recentTransactions: Transaction[];
}
