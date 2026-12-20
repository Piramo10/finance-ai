import { TransactionRepository } from "../repositories/transaction-repository";
import { AppError } from "../utils/app-error";

export class TransactionService {
  async updateTransaction(transactionId: string, userId: string, data: any) {
    const updateData = { ...data };

    if (data.date) {
      const formattedDate = new Date(data.date);

      if (isNaN(formattedDate.getTime())) {
        throw new AppError("Formato de data inválido", 400);
      }

      updateData.date = formattedDate;
    }

    const result = await this.transactionRepository.update(
      transactionId,
      userId,
      updateData,
    );

    if (result.count === 0) {
      throw new AppError("Transação não encontrada", 404);
    }

    return {
      message: "Transação atualizada com sucesso",
    };
  }
  private transactionRepository = new TransactionRepository();

  async listMyTransactions(userId: string) {
    return await this.transactionRepository.findManyByUserId(userId);
  }

  async createTransaction(userId: string, data: any) {
    const formattedDate = data.date ? new Date(data.date) : new Date();

    if (isNaN(formattedDate.getTime())) {
      throw new AppError("Formato de data inválido", 400);
    }

    return await this.transactionRepository.create({
      ...data,
      userId,
      date: formattedDate,
    });
  }

  async deleteTransaction(transactionId: string, userId: string) {
    const deleted = await this.transactionRepository.delete(
      transactionId,
      userId,
    );

    if (!deleted) {
      throw new AppError("Transação não encontrada", 404);
    }

    return { message: "Transação deletada com sucesso" };
  }

  async getDashboardData(userId: string) {
    const totals = await this.transactionRepository.getTotalsByUserId(userId);

    const categoryTotals =
      await this.transactionRepository.getTotalsByCategory(userId);

    const income = totals.find((t) => t.type === "INCOME")?._sum.amount || 0;

    const expense = totals.find((t) => t.type === "EXPENSE")?._sum.amount || 0;

    const balance = Number(income) - Number(expense);

    return {
      balance,
      income: Number(income),
      expense: Number(expense),
      categories: categoryTotals.map((cat) => ({
        categoryId: cat.categoryId,
        total: Number(cat._sum.amount),
      })),
    };
  }

  async getMonthlyFlow(userId: string) {
    const startDate = new Date();

    startDate.setMonth(startDate.getMonth() - 5);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const transactions = await this.transactionRepository.findForMonthlyFlow(
      userId,
      startDate,
    );

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(startDate);

      date.setMonth(startDate.getMonth() + index);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      const month = new Intl.DateTimeFormat("pt-BR", {
        month: "short",
      })
        .format(date)
        .replace(".", "");

      return {
        key,
        month: month.charAt(0).toUpperCase() + month.slice(1),
        income: 0,
        expense: 0,
      };
    });

    const monthMap = new Map(months.map((month) => [month.key, month]));

    for (const transaction of transactions) {
      const date = new Date(transaction.date);

      const key = `${date.getFullYear()}-${date.getMonth()}`;

      const currentMonth = monthMap.get(key);

      if (!currentMonth) {
        continue;
      }

      if (transaction.type === "INCOME") {
        currentMonth.income += Number(transaction.amount);
      } else {
        currentMonth.expense += Number(transaction.amount);
      }
    }

    return months.map(({ key, ...month }) => month);
  }

  async listCategories(type?: string) {
    return await this.transactionRepository.findAllCategories(type);
  }
}
