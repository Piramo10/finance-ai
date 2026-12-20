import { prisma } from "../lib/prisma";
import { Transaction } from "@prisma/client";

export class TransactionRepository {
  async update(id: string, userId: string, data: any) {
    return prisma.transaction.updateMany({
      where: {
        id,
        userId,
      },
      data,
    });
  }
  async findManyByUserId(userId: string): Promise<Transaction[]> {
    return prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      include: { category: true },
    });
  }

  async create(data: any): Promise<Transaction> {
    return prisma.transaction.create({ data });
  }

  async delete(id: string, userId: string) {
    return prisma.transaction.delete({
      where: { id, userId },
    });
  }

  async findForMonthlyFlow(userId: string, startDate: Date) {
    return prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
        },
      },
      select: {
        date: true,
        type: true,
        amount: true,
      },
    });
  }

  async getTotalsByUserId(userId: string) {
    return prisma.transaction.groupBy({
      by: ["type"],
      where: { userId },
      _sum: { amount: true },
    });
  }

  async getTotalsByCategory(userId: string) {
    return prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "EXPENSE" },
      _sum: { amount: true },
    });
  }

  async findAllCategories(type?: string) {
    return prisma.category.findMany({
      where: type ? { type } : undefined,
      orderBy: {
        name: "asc",
      },
    });
  }

  async listCategories() {
    return await this.findAllCategories();
  }
}
