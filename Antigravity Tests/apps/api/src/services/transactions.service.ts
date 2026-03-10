import { prisma } from '../lib/prisma.js';
import { NotFoundError } from '../errors/index.js';
import { Prisma } from '@prisma/client';

export class TransactionsService {
  static async getTransactions(
    userId: string,
    filters: {
      page: number;
      pageSize: number;
      accountId?: string;
      categoryId?: string;
      type?: 'income' | 'expense' | 'transfer';
      startDate?: string;
      endDate?: string;
      search?: string;
    }
  ) {
    const { page, pageSize, accountId, categoryId, type, startDate, endDate, search } = filters;

    const userAccounts = await prisma.account.findMany({
      where: { userId, deletedAt: null },
      select: { id: true },
    });
    const accountIds = userAccounts.map((a: { id: string }) => a.id);

    const where: any = {
      accountId: accountId ? { equals: accountId } : { in: accountIds },
      deletedAt: null,
      ...(categoryId && { categoryId }),
      ...(type && { type }),
      ...(startDate && { transactionDate: { gte: new Date(startDate) } }),
      ...(endDate && {
        transactionDate: {
          ...(startDate ? { gte: new Date(startDate) } : {}),
          lte: new Date(endDate),
        },
      }),
      ...(search && {
        OR: [
          { description: { contains: search, mode: 'insensitive' as const } },
          { notes: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, icon: true, color: true, type: true } },
          account: { select: { id: true, name: true, type: true, color: true } },
        },
        orderBy: { transactionDate: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transaction.count({ where }),
    ]);

    return {
      transactions,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  static async getTransactionById(userId: string, id: string) {
    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        deletedAt: null,
        account: { userId },
      },
      include: {
        category: true,
        account: { select: { id: true, name: true, type: true } },
        attachments: true,
      },
    });

    if (!transaction) {
      throw new NotFoundError('Transaction not found');
    }

    return transaction;
  }

  static async createTransaction(userId: string, data: any) {
    const account = await prisma.account.findFirst({
      where: { id: data.accountId, userId, deletedAt: null },
    });

    if (!account) {
      throw new NotFoundError('Account not found');
    }

    const balanceChange =
      data.type === 'income'
        ? (data.amount as any)
        : (-data.amount as any);

    const [transaction] = await prisma.$transaction([
      prisma.transaction.create({
        data: {
          ...data,
          transactionDate: new Date(data.transactionDate),
        },
        include: {
          category: { select: { id: true, name: true, icon: true, color: true } },
          account: { select: { id: true, name: true } },
        },
      }),
      prisma.account.update({
        where: { id: data.accountId },
        data: { balance: { increment: balanceChange } },
      }),
    ]);

    return transaction;
  }

  static async updateTransaction(userId: string, id: string, data: any) {
    const existing = await prisma.transaction.findFirst({
      where: {
        id,
        deletedAt: null,
        account: { userId },
      },
    });

    if (!existing) {
      throw new NotFoundError('Transaction not found');
    }

    // Calculate balance change if amount or type is modified
    let balanceDifference: any = 0;
    const hasFinancialChange =
      (data.amount !== undefined && Number(data.amount) !== Number(existing.amount)) ||
      (data.type !== undefined && data.type !== existing.type);

    if (hasFinancialChange) {
      const oldAmount = existing.type === 'income' ? Number(existing.amount) : -Number(existing.amount);
      const newAmount =
        (data.type || existing.type) === 'income' ? Number(data.amount || existing.amount) : -Number(data.amount || existing.amount);
      balanceDifference = (newAmount - oldAmount) as any;
    }

    const [transaction] = await prisma.$transaction([
      prisma.transaction.update({
        where: { id },
        data: {
          ...data,
          ...(data.transactionDate && { transactionDate: new Date(data.transactionDate) }),
        },
        include: {
          category: { select: { id: true, name: true, icon: true, color: true } },
          account: { select: { id: true, name: true } },
        },
      }),
      ...(hasFinancialChange
        ? [
            prisma.account.update({
              where: { id: existing.accountId },
              data: { balance: { increment: balanceDifference } },
            }),
          ]
        : []),
    ]);

    return transaction;
  }

  static async deleteTransaction(userId: string, id: string) {
    const existing = await prisma.transaction.findFirst({
      where: {
        id,
        deletedAt: null,
        account: { userId },
      },
    });

    if (!existing) {
      throw new NotFoundError('Transaction not found');
    }

    const balanceRevert =
      existing.type === 'income'
        ? (-Number(existing.amount) as any)
        : (Number(existing.amount) as any);

    await prisma.$transaction([
      prisma.transaction.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
      prisma.account.update({
        where: { id: existing.accountId },
        data: { balance: { increment: balanceRevert } },
      }),
    ]);
  }
}
