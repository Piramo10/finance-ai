"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Filter,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { NewTransactionDialog } from "@/components/transactions/new-transaction-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";

type Transaction = {
  id: string;
  description: string;
  amount: number | string;
  date: string;
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  category?: {
    id: string;
    name: string;
    color?: string | null;
  };
};

function formatCurrency(value: number | string) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function TransactionsContent() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "INCOME" | "EXPENSE">(
    "ALL",
  );

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTransactionType, setNewTransactionType] = useState<
    "INCOME" | "EXPENSE"
  >("EXPENSE");

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  async function loadTransactions() {
    try {
      setIsLoading(true);
      setError("");

      const { data } = await api.get<Transaction[]>("/transactions");

      setTransactions(data);
    } catch (caughtError) {
      console.error("Erro ao carregar transações:", caughtError);
      setError("Não foi possível carregar suas transações. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !normalizedSearch ||
        transaction.description.toLowerCase().includes(normalizedSearch) ||
        transaction.category?.name.toLowerCase().includes(normalizedSearch);

      const matchesType =
        typeFilter === "ALL" || transaction.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [search, transactions, typeFilter]);

  function openNewTransaction(type: "INCOME" | "EXPENSE") {
    setEditingTransaction(null);
    setNewTransactionType(type);
    setIsDialogOpen(true);
  }

  function openEditTransaction(transaction: Transaction) {
    setEditingTransaction(transaction);
    setIsDialogOpen(true);
  }

  async function handleDelete(transactionId: string) {
    const confirmed = window.confirm(
      "Deseja realmente excluir esta transação?",
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/transactions/${transactionId}`);

      setTransactions((currentTransactions) =>
        currentTransactions.filter(
          (transaction) => transaction.id !== transactionId,
        ),
      );
    } catch (caughtError) {
      console.error("Erro ao excluir transação:", caughtError);
      setError("Não foi possível excluir a transação. Tente novamente.");
    }
  }

  return (
    <div className="min-h-screen bg-[#020b18] text-slate-100 lg:grid lg:grid-cols-[268px_minmax(0,1fr)]">
      <AppSidebar />

      <main className="min-w-0">
        <header className="flex h-[73px] items-center border-b border-[#1a2d47] px-5 lg:px-10">
          <h1 className="text-xl font-bold lg:text-2xl">Transações</h1>
        </header>

        <section className="mx-auto max-w-[1280px] px-5 py-6 lg:px-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-emerald-400">
                CONTROLE FINANCEIRO
              </p>

              <h2 className="mt-1 text-3xl font-bold tracking-tight text-white">
                Suas transações
              </h2>

              <p className="mt-2 text-slate-300">
                Acompanhe todas as suas receitas e despesas.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => openNewTransaction("INCOME")}
                className="border-emerald-400/30 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 hover:text-emerald-200"
              >
                <ArrowUpRight className="size-4" />
                Nova receita
              </Button>

              <Button
                onClick={() => openNewTransaction("EXPENSE")}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Plus className="size-4" />
                Nova despesa
              </Button>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-[#223b5e] bg-[#09182b]">
            <div className="flex flex-col gap-4 border-b border-[#223b5e] p-5 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por descrição ou categoria"
                  className="h-10 w-full rounded-lg border border-[#294564] bg-[#061426] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="size-4 text-slate-400" />

                <select
                  value={typeFilter}
                  onChange={(event) =>
                    setTypeFilter(
                      event.target.value as "ALL" | "INCOME" | "EXPENSE",
                    )
                  }
                  className="h-10 rounded-lg border border-[#294564] bg-[#061426] px-3 text-sm text-slate-200 outline-none focus:border-emerald-400"
                >
                  <option value="ALL">Todos os tipos</option>
                  <option value="INCOME">Receitas</option>
                  <option value="EXPENSE">Despesas</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="mx-5 mt-5 rounded-lg border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="grid min-h-64 place-items-center">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <LoaderCircle className="size-5 animate-spin text-emerald-400" />
                  Carregando transações...
                </div>
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="grid min-h-64 place-items-center p-8 text-center">
                <div>
                  <p className="text-lg font-semibold text-white">
                    Nenhuma transação encontrada
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Crie sua primeira receita ou despesa para começar.
                  </p>

                  <Button
                    onClick={() => openNewTransaction("EXPENSE")}
                    className="mt-5 bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Plus className="size-4" />
                    Nova transação
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="border-b border-[#223b5e] text-xs uppercase tracking-wide text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Descrição</th>
                      <th className="px-5 py-4 font-medium">Categoria</th>
                      <th className="px-5 py-4 font-medium">Data</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Valor
                      </th>
                      <th className="w-16 px-5 py-4" />
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTransactions.map((transaction) => {
                      const isIncome = transaction.type === "INCOME";

                      return (
                        <tr
                          key={transaction.id}
                          className="border-b border-[#1a2d47] last:border-0 hover:bg-[#0d2038]"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span
                                className={`grid size-9 place-items-center rounded-lg ${
                                  isIncome
                                    ? "bg-emerald-400/15 text-emerald-300"
                                    : "bg-rose-400/15 text-rose-300"
                                }`}
                              >
                                {isIncome ? (
                                  <ArrowUpRight className="size-4" />
                                ) : (
                                  <ArrowDownRight className="size-4" />
                                )}
                              </span>

                              <span className="font-medium text-slate-100">
                                {transaction.description}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-slate-300">
                            <span className="inline-flex items-center gap-2">
                              <i
                                className="size-2.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    transaction.category?.color ?? "#7486a1",
                                }}
                              />

                              {transaction.category?.name ?? "Sem categoria"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-slate-400">
                            {formatDate(transaction.date)}
                          </td>

                          <td
                            className={`px-5 py-4 text-right font-semibold ${
                              isIncome ? "text-emerald-400" : "text-rose-300"
                            }`}
                          >
                            {isIncome ? "+" : "-"}{" "}
                            {formatCurrency(transaction.amount)}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => openEditTransaction(transaction)}
                                className="rounded-md p-2 text-slate-400 transition hover:bg-sky-400/10 hover:text-sky-300"
                                aria-label={`Editar ${transaction.description}`}
                                title="Editar transação"
                              >
                                <Pencil className="size-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(transaction.id)}
                                className="rounded-md p-2 text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-300"
                                aria-label={`Excluir ${transaction.description}`}
                                title="Excluir transação"
                              >
                                <Trash2 className="size-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      <NewTransactionDialog
        open={isDialogOpen}
        initialType={newTransactionType}
        transaction={editingTransaction}
        onOpenChange={(open) => {
          setIsDialogOpen(open);

          if (!open) {
            setEditingTransaction(null);
          }
        }}
        onSuccess={loadTransactions}
      />
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <AuthGuard>
      <TransactionsContent />
    </AuthGuard>
  );
}
