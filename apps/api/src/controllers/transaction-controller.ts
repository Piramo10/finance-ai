import { FastifyRequest, FastifyReply } from "fastify";
import { TransactionService } from "../services/transaction-service";
import { z } from "zod";

const createTransactionSchema = z.object({
  description: z.string().min(2, "Descrição muito curta"),
  amount: z.number().gt(0, "O valor deve ser maior que zero"),
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.string().min(1, "ID de categoria é obrigatório"),
  date: z.string().optional(),
});

const updateTransactionSchema = z
  .object({
    description: z.string().min(2, "Descrição muito curta").optional(),
    amount: z.number().gt(0, "O valor deve ser maior que zero").optional(),
    type: z.enum(["INCOME", "EXPENSE"]).optional(),
    categoryId: z.string().min(1, "ID de categoria é obrigatório").optional(),
    date: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualizar.",
  });

export class TransactionController {
  private transactionService = new TransactionService();

  async list(request: FastifyRequest, reply: FastifyReply) {
    const { user } = request as any;

    const transactions = await this.transactionService.listMyTransactions(
      user.id,
    );

    return reply.status(200).send(transactions);
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { user } = request as any;

      const data = createTransactionSchema.parse(request.body);

      const transaction = await this.transactionService.createTransaction(
        user.id,
        data,
      );

      return reply.status(201).send(transaction);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({ errors: error.errors });
      }

      throw error;
    }
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { user } = request as any;
      const { id } = request.params as { id: string };

      const data = updateTransactionSchema.parse(request.body);

      const result = await this.transactionService.updateTransaction(
        id,
        user.id,
        data,
      );

      return reply.status(200).send(result);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return reply.status(400).send({
          errors: error.errors,
        });
      }

      throw error;
    }
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { user } = request as any;
    const { id } = request.params as { id: string };

    const result = await this.transactionService.deleteTransaction(id, user.id);

    return reply.status(200).send(result);
  }

  async getDashboard(request: FastifyRequest, reply: FastifyReply) {
    const { user } = request as any;

    const dashboardData = await this.transactionService.getDashboardData(
      user.id,
    );

    return reply.status(200).send(dashboardData);
  }

  async getMonthlyFlow(request: FastifyRequest, reply: FastifyReply) {
    const { user } = request as any;

    const monthlyFlow = await this.transactionService.getMonthlyFlow(user.id);

    return reply.status(200).send(monthlyFlow);
  }

  async listCategories(request: FastifyRequest, reply: FastifyReply) {
    const { type } = request.query as {
      type?: string;
    };

    const categories = await this.transactionService.listCategories(type);

    return reply.status(200).send(categories);
  }
}
