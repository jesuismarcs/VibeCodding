import { prisma } from '../lib/prisma.js';
import { NotFoundError, PlanLimitError } from '../errors/index.js';
import { config } from '../config/index.js';

export class AccountsService {
  static async getAccounts(userId: string) {
    return prisma.account.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  static async getAccountById(userId: string, id: string) {
    const account = await prisma.account.findFirst({
      where: { id, userId, deletedAt: null },
    });

    if (!account) {
      throw new NotFoundError('Account not found');
    }

    return account;
  }

  static async createAccount(userId: string, data: any, plan: string = 'free') {
    // Freemium check
    const limits = (config as any).features?.[plan] || { maxAccounts: 1 };
    const currentCount = await prisma.account.count({
      where: { userId, deletedAt: null },
    });

    if (currentCount >= limits.maxAccounts) {
      throw new PlanLimitError('accounts', limits.maxAccounts);
    }

    return prisma.account.create({
      data: {
        ...data,
        userId,
      },
    });
  }

  static async updateAccount(userId: string, id: string, data: any) {
    const existing = await prisma.account.findFirst({
      where: { id, userId, deletedAt: null },
    });

    if (!existing) {
      throw new NotFoundError('Account not found');
    }

    return prisma.account.update({
      where: { id },
      data,
    });
  }

  static async deleteAccount(userId: string, id: string) {
    const existing = await prisma.account.findFirst({
      where: { id, userId, deletedAt: null },
    });

    if (!existing) {
      throw new NotFoundError('Account not found');
    }

    const now = new Date();
    await prisma.$transaction([
      prisma.account.update({
        where: { id },
        data: { deletedAt: now },
      }),
      prisma.transaction.updateMany({
        where: { accountId: id, deletedAt: null },
        data: { deletedAt: now },
      }),
    ]);
  }
}
