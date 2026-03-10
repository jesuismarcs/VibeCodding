import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export class DashboardService {
  static async getDashboardData(userId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get user's accounts
    const accounts = await prisma.account.findMany({
      where: { userId, deletedAt: null, isActive: true },
      select: { id: true, balance: true },
    });

    const accountIds = accounts.map((a: { id: string }) => a.id);
    const totalBalance = accounts.reduce((sum: number, a: { balance: any }) => sum + Number(a.balance), 0);

    // Monthly income & expenses
    const monthlyAggregation = await prisma.transaction.groupBy({
      by: ['type'],
      where: {
        accountId: { in: accountIds },
        transactionDate: { gte: startOfMonth, lte: endOfMonth },
        deletedAt: null,
      },
      _sum: { amount: true },
    });

    const monthlyIncome = Number(
      monthlyAggregation.find((a: { type: string; _sum: { amount: any } }) => a.type === 'income')?._sum.amount || 0
    );
    const monthlyExpenses = Number(
      monthlyAggregation.find((a: { type: string; _sum: { amount: any } }) => a.type === 'expense')?._sum.amount || 0
    );

    // Top expense categories this month
    const topCategories = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        accountId: { in: accountIds },
        type: 'expense',
        transactionDate: { gte: startOfMonth, lte: endOfMonth },
        deletedAt: null,
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 5,
    });

    const categoryIds = topCategories.map((tc: { categoryId: string }) => tc.categoryId);
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
    });

    const topCategoriesWithDetails = topCategories.map((tc: { categoryId: string; _sum: { amount: any } }) => ({
      category: categories.find((c: { id: string }) => c.id === tc.categoryId),
      total: Number(tc._sum.amount),
    }));

    // Recent transactions
    const recentTransactions = await prisma.transaction.findMany({
      where: { accountId: { in: accountIds }, deletedAt: null },
      include: {
        category: { select: { id: true, name: true, icon: true, color: true } },
        account: { select: { id: true, name: true, color: true } },
      },
      orderBy: { transactionDate: 'desc' },
      take: 10,
    });

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings: monthlyIncome - monthlyExpenses,
      topCategories: topCategoriesWithDetails,
      recentTransactions,
    };
  }
}
