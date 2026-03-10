import { prisma } from '../lib/prisma.js';
import { NotFoundError, ForbiddenError, ConflictError } from '../errors/index.js';

export class CategoriesService {
  static async getCategories(userId: string) {
    return prisma.category.findMany({
      where: {
        OR: [{ userId }, { userId: null, isSystem: true }],
      },
      orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  static async createCategory(userId: string, data: any) {
    return prisma.category.create({
      data: {
        ...data,
        userId,
        isSystem: false,
      },
    });
  }

  static async updateCategory(userId: string, id: string, data: any) {
    const existing = await prisma.category.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundError('Category not found or is a system category');
    }

    if (existing.isSystem) {
      throw new ForbiddenError('Cannot modify system categories');
    }

    return prisma.category.update({
      where: { id },
      data,
    });
  }

  static async deleteCategory(userId: string, id: string) {
    const existing = await prisma.category.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new NotFoundError('Category not found');
    }

    if (existing.isSystem) {
      throw new ForbiddenError('Cannot delete system categories');
    }

    const txCount = await prisma.transaction.count({
      where: { categoryId: id, deletedAt: null },
    });

    if (txCount > 0) {
      throw new ConflictError(
        `Cannot delete category with ${txCount} transaction(s). Reassign them first.`
      );
    }

    await prisma.category.delete({ where: { id } });
  }
}
