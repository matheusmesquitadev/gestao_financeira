import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { categoryService } from "@/services/categoryService";
import { transactionService } from "@/services/transactionService";
import { orcamentoService } from "@/services/orcamentoService";
import { metasService } from "@/services/metasService";
import { gruposService } from "@/services/gruposService";

export type TransactionType = "income" | "expense";
export type Visibility = "personal" | "group";

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  visibility: Visibility;
  groupId?: number;
  usuarioId?: number;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  description: string;
  date: string;
  visibility: Visibility;
  usuarioId?: number;
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  icon: string;
  proprietarioId?: number;
  members: GroupMember[];
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member" | "viewer";
}

export interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  limit: number;
  spent: number;
  month: string;
  visibility: Visibility;
  groupId?: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  visibility: Visibility;
  groupId?: string;
  completed: boolean;
}

interface AppContextType {
  categories: Category[];
  refreshCategories: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshBudgets: () => Promise<void>;
  refreshGoals: () => Promise<void>;
  refreshGroups: () => Promise<void>;
  addCategory: (category: Omit<Category, "id">) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, "id">) => Promise<void>;
  updateTransaction: (
    id: string,
    transaction: Partial<Transaction>,
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  groups: Group[];
  addGroup: (group: Omit<Group, "id">) => Promise<void>;
  updateGroup: (id: string, group: Partial<Group>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  addMembroGrupo: (grupoId: string, usuarioId: number) => Promise<void>;
  removeMembroGrupo: (grupoId: string, usuarioId: number) => Promise<void>;
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, "id" | "spent">) => Promise<void>;
  updateBudget: (id: string, budget: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, "id" | "completed">) => Promise<void>;
  updateGoal: (id: string, goal: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Dados mock iniciais
const mockCategories: Category[] = [
  {
    id: "1",
    name: "Salário",
    type: "income",
    icon: "💰",
    color: "#10B981",
    visibility: "personal",
  },
  {
    id: "2",
    name: "Freelance",
    type: "income",
    icon: "💼",
    color: "#059669",
    visibility: "personal",
  },
  {
    id: "3",
    name: "Alimentação",
    type: "expense",
    icon: "🍔",
    color: "#EF4444",
    visibility: "personal",
  },
  {
    id: "4",
    name: "Transporte",
    type: "expense",
    icon: "🚗",
    color: "#F97316",
    visibility: "personal",
  },
  {
    id: "5",
    name: "Lazer",
    type: "expense",
    icon: "🎮",
    color: "#EC4899",
    visibility: "personal",
  },
  {
    id: "6",
    name: "Saúde",
    type: "expense",
    icon: "🏥",
    color: "#8B5CF6",
    visibility: "personal",
  },
  {
    id: "7",
    name: "Educação",
    type: "expense",
    icon: "📚",
    color: "#3B82F6",
    visibility: "personal",
  },
  {
    id: "8",
    name: "Moradia",
    type: "expense",
    icon: "🏠",
    color: "#F59E0B",
    visibility: "personal",
  },
];

const mockTransactions: Transaction[] = [
  {
    id: "1",
    type: "income",
    amount: 5000,
    category: "1",
    categoryName: "Salário",
    categoryColor: "#10B981",
    categoryIcon: "💰",
    description: "Salário Janeiro",
    date: "2026-01-01",
    visibility: "personal",
  },
  {
    id: "2",
    type: "expense",
    amount: 450,
    category: "3",
    categoryName: "Alimentação",
    categoryColor: "#EF4444",
    categoryIcon: "🍔",
    description: "Supermercado",
    date: "2026-01-05",
    visibility: "personal",
  },
  {
    id: "3",
    type: "expense",
    amount: 200,
    category: "4",
    categoryName: "Transporte",
    categoryColor: "#F97316",
    categoryIcon: "🚗",
    description: "Combustível",
    date: "2026-01-10",
    visibility: "personal",
  },
  {
    id: "4",
    type: "expense",
    amount: 150,
    category: "5",
    categoryName: "Lazer",
    categoryColor: "#EC4899",
    categoryIcon: "🎮",
    description: "Cinema",
    date: "2026-01-15",
    visibility: "personal",
  },
  {
    id: "5",
    type: "income",
    amount: 1200,
    category: "2",
    categoryName: "Freelance",
    categoryColor: "#059669",
    categoryIcon: "💼",
    description: "Projeto Website",
    date: "2026-01-20",
    visibility: "personal",
  },
  {
    id: "6",
    type: "expense",
    amount: 1200,
    category: "8",
    categoryName: "Moradia",
    categoryColor: "#F59E0B",
    categoryIcon: "🏠",
    description: "Aluguel Janeiro",
    date: "2026-01-01",
    visibility: "personal",
  },
  {
    id: "7",
    type: "expense",
    amount: 300,
    category: "3",
    categoryName: "Alimentação",
    categoryColor: "#EF4444",
    categoryIcon: "🍔",
    description: "Restaurantes",
    date: "2026-01-12",
    visibility: "personal",
  },
  {
    id: "8",
    type: "expense",
    amount: 250,
    category: "7",
    categoryName: "Educação",
    categoryColor: "#3B82F6",
    categoryIcon: "📚",
    description: "Curso Online",
    date: "2026-01-18",
    visibility: "personal",
  },
];

const mockGroups: Group[] = [
  {
    id: "1",
    name: "Família Silva",
    description: "Finanças da família",
    icon: "👨‍👩‍👧‍👦",
    members: [
      { id: "1", name: "João Silva", email: "joao@email.com", role: "admin" },
      {
        id: "2",
        name: "Maria Silva",
        email: "maria@email.com",
        role: "member",
      },
    ],
  },
  {
    id: "2",
    name: "Casal",
    description: "Despesas compartilhadas",
    icon: "💑",
    members: [
      { id: "1", name: "João Silva", email: "joao@email.com", role: "admin" },
      { id: "3", name: "Ana Costa", email: "ana@email.com", role: "admin" },
    ],
  },
];

const mockBudgets: Budget[] = [
  {
    id: "1",
    categoryId: "3",
    categoryName: "Alimentação",
    categoryColor: "#EF4444",
    limit: 800,
    spent: 750,
    month: "2026-01",
    visibility: "personal",
  },
  {
    id: "2",
    categoryId: "4",
    categoryName: "Transporte",
    categoryColor: "#F97316",
    limit: 400,
    spent: 200,
    month: "2026-01",
    visibility: "personal",
  },
  {
    id: "3",
    categoryId: "5",
    categoryName: "Lazer",
    categoryColor: "#EC4899",
    limit: 300,
    spent: 150,
    month: "2026-01",
    visibility: "personal",
  },
];

const mockGoals: Goal[] = [
  {
    id: "1",
    name: "Notebook Novo",
    targetAmount: 3500,
    currentAmount: 2700,
    deadline: "2026-03-31",
    visibility: "personal",
    completed: false,
  },
  {
    id: "2",
    name: "Viagem Férias",
    targetAmount: 5000,
    currentAmount: 1500,
    deadline: "2026-07-01",
    visibility: "personal",
    completed: false,
  },
  {
    id: "3",
    name: "Reserva Emergência",
    targetAmount: 10000,
    currentAmount: 4500,
    deadline: "2026-12-31",
    visibility: "personal",
    completed: false,
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // Dentro do AppProvider:
  const refreshCategories = async () => {
    try {
      const cats = await categoryService.list();
      const mappedCats: Category[] = (cats as any[]).map((c) => ({
        id: String(c.id),
        name: c.nome,
        type: c.tipo === "RECEITA" ? "income" : "expense",
        icon: c.icone ?? c.icon ?? "💰",
        color: c.cor ?? c.color ?? "#10B981",
        visibility: c.grupoId ? "group" : "personal",
        groupId: c.grupoId ? Number(c.grupoId) : undefined,
        usuarioId: c.usuarioId ? Number(c.usuarioId) : undefined,
      }));
      setCategories(mappedCats);
    } catch (err) {
      console.error("Erro ao recarregar categorias:", err);
    }
  };

  const refreshTransactions = async () => {
    try {
      const trans = await transactionService.list();
      const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
        id: String(t.id),
        type: t.tipo === "RECEITA" ? "income" : "expense",
        amount: Number(t.valor),
        category: String(t.categoriaId ?? t.categoria?.id ?? ""),
        categoryName: t.categoria?.nome ?? "Categoria Desconhecida",
        categoryColor: t.categoria?.cor ?? "#6B7280",
        categoryIcon: t.categoria?.icone ?? "💰",
        description: t.descricao ?? "",
        date: t.data
          ? new Date(t.data).toISOString()
          : new Date().toISOString(),
        visibility: t.grupoId ? "group" : "personal",
        groupId: t.grupoId ? String(t.grupoId) : undefined,
      }));
      setTransactions(mappedTrans.reverse());
    } catch (err) {
      console.error("Erro ao recarregar transações:", err);
    }
  };

  const refreshBudgets = async () => {
    try {
      // Refresh categories first to ensure we have the latest
      await refreshCategories();

      // Fetch transactions first to ensure we have the latest
      const trans = await transactionService.list();
      const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
        id: String(t.id),
        type: t.tipo === "RECEITA" ? "income" : "expense",
        amount: Number(t.valor),
        category: String(t.categoriaId ?? t.categoria?.id ?? ""),
        categoryName: t.categoria?.nome ?? "Categoria Desconhecida",
        categoryColor: t.categoria?.cor ?? "#6B7280",
        categoryIcon: t.categoria?.icone ?? "💰",
        description: t.descricao ?? "",
        date: t.data
          ? new Date(t.data).toISOString()
          : new Date().toISOString(),
        visibility: t.grupoId ? "group" : "personal",
        groupId: t.grupoId ? String(t.grupoId) : undefined,
      }));
      setTransactions(mappedTrans.reverse());

      const orcamentos = await orcamentoService.list();
      const mappedOrcamentos: Budget[] = (orcamentos as any[]).map((o) => {
        // Calcular spent com base nas transações atuais
        const budgetMonth = `${o.ano}-${String(o.mes).padStart(2, "0")}`;
        const spent = mappedTrans
          .filter((t) => {
            const transactionMonth = new Date(t.date)
              .toISOString()
              .substring(0, 7);
            return (
              t.type === "expense" &&
              t.category === String(o.categoriaId) &&
              transactionMonth === budgetMonth
            );
          })
          .reduce((sum, t) => sum + t.amount, 0);

        // Find category name from updated categories
        const category = categories.find(c => c.id === String(o.categoriaId));
        const categoryName = o.categoriaNome ?? category?.name ?? "";

        return {
          id: String(o.id),
          categoryId: String(o.categoriaId ?? ""),
          categoryName: categoryName,
          categoryColor: o.categoriaColor ?? category?.color ?? "#10B981",
          limit: Number(o.valor),
          spent: spent,
          month: budgetMonth,
          visibility: o.grupoId ? "group" : "personal",
          groupId: o.grupoId ? String(o.grupoId) : undefined,
        };
      });
      setBudgets(mappedOrcamentos);
    } catch (err) {
      console.error("Erro ao recarregar orçamentos:", err);
    }
  };

  const refreshGoals = async () => {
    try {
      const metas = await metasService.list();
      const mappedMetas: Goal[] = (metas as any[]).map((m) => ({
        id: String(m.id),
        name: m.nome,
        targetAmount: Number(m.valorAlvo),
        currentAmount: Number(m.valorAtual ?? 0),
        deadline: m.prazo ? new Date(m.prazo).toISOString() : "2026-12-31",
        visibility: m.grupoId ? "group" : "personal",
        groupId: m.grupoId ? String(m.grupoId) : undefined,
        completed: m.concluida ?? false,
      }));
      setGoals(mappedMetas);
    } catch (err) {
      console.error("Erro ao recarregar metas:", err);
    }
  };

  const refreshGroups = async () => {
    try {
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        proprietarioId: g.proprietarioId,
        members: (g.membros ?? []).map((m: any) => ({
          id: String(m.usuarioId),
          name: m.usuario?.nome ?? "",
          email: m.usuario?.email ?? "",
          role: "member" as const,
        })),
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      console.error("Erro ao recarregar grupos:", err);
    }
  };

  const addCategory = async (category: Omit<Category, "id">): Promise<void> => {
    const payload = {
      name: category.name,
      type: category.type,
      icon: category.icon,
      color: category.color,
      grupoId: category.visibility === "group" ? category.groupId : undefined,
      usuarioId: category.visibility === "personal" ? 1 : undefined,
    } as any;

    try {
      await categoryService.create(payload);
      // Recarregar categorias do backend
      const cats = await categoryService.list();
      const mappedCats: Category[] = (cats as any[]).map((c) => ({
        id: String(c.id),
        name: c.nome,
        type: c.tipo === "RECEITA" ? "income" : "expense",
        icon: c.icone ?? c.icon ?? "💰",
        color: c.cor ?? c.color ?? "#10B981",
        visibility: c.grupoId ? "group" : "personal",
        groupId: c.grupoId ? Number(c.grupoId) : undefined,
        usuarioId: c.usuarioId ? Number(c.usuarioId) : undefined,
      }));
      setCategories(mappedCats);
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  // Buscar categoria em memória
  const getCategory = (id: string) => {
    return categories.find((c) => c.id === id);
  };

  // Carregar categorias, transações, orçamentos, metas e grupos do backend ao montar
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const cats = await categoryService.list();
        if (!mounted) return;
        const mappedCats: Category[] = (cats as any[]).map((c) => ({
          id: String(c.id),
          name: c.nome,
          type: c.tipo === "RECEITA" ? "income" : "expense",
          icon: c.icone ?? c.icon ?? "💰",
          color: c.cor ?? c.color ?? "#10B981",
          visibility: c.grupoId ? "group" : "personal",
          groupId: c.grupoId ? Number(c.grupoId) : undefined,
          usuarioId: c.usuarioId ? Number(c.usuarioId) : undefined,
        }));
        setCategories(mappedCats);
      } catch (err) {
        setCategories([]);
      }

      try {
        const trans = await transactionService.list();
        if (!mounted) return;
        const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
          id: String(t.id),
          type: t.tipo === "RECEITA" ? "income" : "expense",
          amount: Number(t.valor),
          category: String(t.categoriaId ?? t.categoria?.id ?? ""),
          categoryName: t.categoria?.nome ?? "Categoria Desconhecida",
          categoryColor: t.categoria?.cor ?? "#6B7280",
          categoryIcon: t.categoria?.icone ?? "💰",
          description: t.descricao ?? "",
          date: t.data
            ? new Date(t.data).toISOString()
            : new Date().toISOString(),
          visibility: t.grupoId ? "group" : "personal",
          groupId: t.grupoId ? String(t.grupoId) : undefined,
        }));
        setTransactions(mappedTrans.reverse());

        // Carregar orçamentos APÓS transações, para poder calcular o spent
        try {
          const orcamentos = await orcamentoService.list();
          if (!mounted) return;

          const mappedOrcamentos: Budget[] = (orcamentos as any[]).map((o) => {
            // Calcular spent com base nas transações do mês
            const budgetMonth = `${o.ano}-${String(o.mes).padStart(2, "0")}`;
            const spent = mappedTrans
              .filter((t) => {
                // Verifica se a transação é despesa, da categoria correta e do mês correto
                const transactionMonth = new Date(t.date)
                  .toISOString()
                  .substring(0, 7);
                return (
                  t.type === "expense" &&
                  t.category === String(o.categoriaId) &&
                  transactionMonth === budgetMonth
                );
              })
              .reduce((sum, t) => sum + t.amount, 0);

            return {
              id: String(o.id),
              categoryId: String(o.categoriaId ?? ""),
              categoryName: o.categoriaNome ?? "",
              categoryColor: o.categoriaColor ?? "#10B981",
              limit: Number(o.valor),
              spent: spent,
              month: budgetMonth,
              visibility: o.grupoId ? "group" : "personal",
              groupId: o.grupoId ? String(o.grupoId) : undefined,
            };
          });
          setBudgets(mappedOrcamentos);
        } catch (err) {
          setBudgets([]);
        }
      } catch (err) {
        setTransactions([]);
      }

      try {
        const metas = await metasService.list();
        if (!mounted) return;
        const mappedMetas: Goal[] = (metas as any[]).map((m) => ({
          id: String(m.id),
          name: m.nome,
          targetAmount: Number(m.valorAlvo),
          currentAmount: Number(m.valorAtual ?? 0),
          deadline: m.prazo ? new Date(m.prazo).toISOString() : "2026-12-31",
          visibility: m.grupoId ? "group" : "personal",
          groupId: m.grupoId ? String(m.grupoId) : undefined,
          completed: m.concluida ?? false,
        }));
        setGoals(mappedMetas);
      } catch (err) {
        setGoals([]);
      }
      //ajuste teste

      try {
        const grupos = await gruposService.list();
        if (!mounted) return;
        const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
          id: String(g.id),
          name: g.nome,
          description: g.descricao ?? "",
          icon: "👥",
          proprietarioId: g.proprietarioId,
          members: (g.membros ?? []).map((m: any) => ({
            id: String(m.usuarioId),
            name: m.usuario?.nome ?? "",
            email: m.usuario?.email ?? "",
            role: "member" as const, // TODO: implementar roles no backend
          })),
        }));
        setGroups(mappedGrupos);
      } catch (err) {
        setGroups([]);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Helper para recalcular spent dos orçamentos baseado nas transações
  const recalculateBudgetSpent = (
    trans: Transaction[],
    currentBudgets: Budget[],
  ): Budget[] => {
    return currentBudgets.map((budget) => {
      const spent = trans
        .filter((t) => {
          const transactionMonth = new Date(t.date)
            .toISOString()
            .substring(0, 7);
          return (
            t.type === "expense" &&
            t.category === budget.categoryId &&
            transactionMonth === budget.month
          );
        })
        .reduce((sum, t) => sum + t.amount, 0);

      return { ...budget, spent };
    });
  };

  // Criar transação via API
  const addTransaction = async (
    transaction: Omit<Transaction, "id">,
  ): Promise<void> => {
    const payload: any = {
      type: transaction.type,
      amount: transaction.amount,
      date: transaction.date,
      description: transaction.description,
      category: transaction.category,
      usuarioId: transaction.usuarioId,
      grupoId: transaction.groupId ? Number(transaction.groupId) : undefined,
    };

    try {
      await transactionService.create(payload);
      // Recarregar transações do backend
      const trans = await transactionService.list();
      const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
        id: String(t.id),
        type: t.tipo === "RECEITA" ? "income" : "expense",
        amount: Number(t.valor),
        category: String(t.categoriaId ?? t.categoria?.id ?? ""),
        categoryName: t.categoria?.nome ?? "",
        categoryColor: t.categoria?.cor ?? "",
        categoryIcon: t.categoria?.icone ?? "",
        description: t.descricao ?? "",
        date: t.data
          ? new Date(t.data).toISOString()
          : new Date().toISOString(),
        visibility: t.grupoId ? "group" : "personal",
        groupId: t.grupoId ? String(t.grupoId) : undefined,
      }));
      setTransactions(mappedTrans.reverse());
      // Recalcular budgets com as novas transações
      setBudgets(recalculateBudgetSpent(mappedTrans, budgets));
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  // Atualizar categoria via API
  const updateCategory = async (
    id: string,
    category: Partial<Category>,
  ): Promise<void> => {
    const payload: any = {};
    if (category.name) payload.nome = category.name;
    if (category.type)
      payload.tipo = category.type === "income" ? "RECEITA" : "DESPESA";
    if (category.icon) payload.icone = category.icon;
    if (category.color) payload.cor = category.color;
    if (category.groupId) payload.grupoId = Number(category.groupId);

    try {
      await categoryService.update(id, payload);
      // Recarregar categorias do backend
      const cats = await categoryService.list();
      const mappedCats: Category[] = (cats as any[]).map((c) => ({
        id: String(c.id),
        name: c.nome,
        type: c.tipo === "RECEITA" ? "income" : "expense",
        icon: c.icone ?? c.icon ?? "💰",
        color: c.cor ?? c.color ?? "#10B981",
        visibility: c.grupoId ? "group" : "personal",
        groupId: c.grupoId ? Number(c.grupoId) : undefined,
        usuarioId: c.usuarioId ? Number(c.usuarioId) : undefined,
      }));
      setCategories(mappedCats);
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  // Deletar categoria via API
  const deleteCategory = async (id: string): Promise<void> => {
    try {
      await categoryService.delete(id);
      // Recarregar categorias do backend
      const cats = await categoryService.list();
      const mappedCats: Category[] = (cats as any[]).map((c) => ({
        id: String(c.id),
        name: c.nome,
        type: c.tipo === "RECEITA" ? "income" : "expense",
        icon: c.icone ?? c.icon ?? "💰",
        color: c.cor ?? c.color ?? "#10B981",
        visibility: c.grupoId ? "group" : "personal",
        groupId: c.grupoId ? Number(c.grupoId) : undefined,
        usuarioId: c.usuarioId ? Number(c.usuarioId) : undefined,
      }));
      setCategories(mappedCats);
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  // Atualizar transação via API
  const updateTransaction = async (
    id: string,
    transaction: Partial<Transaction>,
  ): Promise<void> => {
    const payload: any = {};
    if (transaction.description) payload.descricao = transaction.description;
    if (transaction.amount) payload.valor = transaction.amount;
    if (transaction.date) payload.data = transaction.date;
    if (transaction.category)
      payload.categoriaId = Number(transaction.category);
    if (transaction.type)
      payload.tipo = transaction.type === "income" ? "RECEITA" : "DESPESA";

    try {
      await transactionService.update(id, payload);
      // Recarregar transações do backend
      const trans = await transactionService.list();
      const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
        id: String(t.id),
        type: t.tipo === "RECEITA" ? "income" : "expense",
        amount: Number(t.valor),
        category: String(t.categoriaId ?? t.categoria?.id ?? ""),
        categoryName: t.categoria?.nome ?? "",
        categoryColor: t.categoria?.cor ?? "",
        categoryIcon: t.categoria?.icone ?? "",
        description: t.descricao ?? "",
        date: t.data
          ? new Date(t.data).toISOString()
          : new Date().toISOString(),
        visibility: t.grupoId ? "group" : "personal",
        groupId: t.grupoId ? String(t.grupoId) : undefined,
      }));
      setTransactions(mappedTrans.reverse());
      // Recalcular budgets com as transações atualizadas
      setBudgets(recalculateBudgetSpent(mappedTrans, budgets));
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  // Deletar transação via API
  const deleteTransaction = async (id: string): Promise<void> => {
    try {
      await transactionService.delete(id);
      // Recarregar transações do backend
      const trans = await transactionService.list();
      const mappedTrans: Transaction[] = (trans as any[]).map((t) => ({
        id: String(t.id),
        type: t.tipo === "RECEITA" ? "income" : "expense",
        amount: Number(t.valor),
        category: String(t.categoriaId ?? t.categoria?.id ?? ""),
        categoryName: t.categoria?.nome ?? "",
        categoryColor: t.categoria?.cor ?? "",
        categoryIcon: t.categoria?.icone ?? "",
        description: t.descricao ?? "",
        date: t.data
          ? new Date(t.data).toISOString()
          : new Date().toISOString(),
        visibility: t.grupoId ? "group" : "personal",
        groupId: t.grupoId ? String(t.grupoId) : undefined,
      }));
      setTransactions(mappedTrans.reverse());
      // Recalcular budgets com as transações atualizadas
      setBudgets(recalculateBudgetSpent(mappedTrans, budgets));
    } catch (err) {
      // Propagar erro sem fallback local
      throw err;
    }
  };

  const addGroup = async (group: Omit<Group, "id">): Promise<void> => {
    const payload: any = {
      nome: group.name,
      descricao: group.description,
      proprietarioId: group.proprietarioId,
    };

    try {
      await gruposService.create(payload);
      // Recarregar grupos do backend
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        members: [],
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      throw err;
    }
  };

  const updateGroup = async (
    id: string,
    group: Partial<Group>,
  ): Promise<void> => {
    const payload: any = {};
    if (group.name) payload.nome = group.name;
    if (group.description) payload.descricao = group.description;

    try {
      await gruposService.update(Number(id), payload);
      // Recarregar grupos do backend
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        members: [],
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      throw err;
    }
  };

  const deleteGroup = async (id: string): Promise<void> => {
    try {
      await gruposService.delete(Number(id));
      // Recarregar grupos do backend
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        members: [],
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      throw err;
    }
  };

  const addMembroGrupo = async (
    grupoId: string,
    usuarioId: number,
  ): Promise<void> => {
    try {
      await gruposService.addMembro(Number(grupoId), usuarioId);
      // Recarregar grupos do backend para atualizar membros
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        proprietarioId: g.proprietarioId,
        members: (g.membros ?? []).map((m: any) => ({
          id: String(m.usuarioId),
          name: m.usuario?.nome ?? "",
          email: m.usuario?.email ?? "",
          role: "member" as const,
        })),
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      throw err;
    }
  };

  const removeMembroGrupo = async (
    grupoId: string,
    usuarioId: number,
  ): Promise<void> => {
    try {
      await gruposService.removeMembro(Number(grupoId), usuarioId);
      // Recarregar grupos do backend
      const grupos = await gruposService.list();
      const mappedGrupos: Group[] = (grupos as any[]).map((g) => ({
        id: String(g.id),
        name: g.nome,
        description: g.descricao ?? "",
        icon: "👥",
        proprietarioId: g.proprietarioId,
        members: (g.membros ?? []).map((m: any) => ({
          id: String(m.usuarioId),
          name: m.usuario?.nome ?? "",
          email: m.usuario?.email ?? "",
          role: "member" as const,
        })),
      }));
      setGroups(mappedGrupos);
    } catch (err) {
      throw err;
    }
  };

  const addBudget = async (
    budget: Omit<Budget, "id" | "spent">,
  ): Promise<void> => {
    const [year, month] = budget.month.split("-");
    const payload: any = {
      valor: budget.limit,
      mes: Number(month),
      ano: Number(year),
      categoriaId: Number(budget.categoryId),
      grupoId: budget.groupId ? Number(budget.groupId) : undefined,
    };

    try {
      await orcamentoService.create(payload);
      // Recarregar orçamentos do backend
      const orcamentos = await orcamentoService.list();
      const mappedOrcamentos: Budget[] = (orcamentos as any[]).map((o) => ({
        id: String(o.id),
        categoryId: String(o.categoriaId ?? ""),
        categoryName: o.categoriaNome ?? "",
        categoryColor: o.categoriaColor ?? "#10B981",
        limit: Number(o.valor),
        spent: 0,
        month: `${o.ano}-${String(o.mes).padStart(2, "0")}`,
        visibility: o.grupoId ? "group" : "personal",
        groupId: o.grupoId ? String(o.grupoId) : undefined,
      }));
      setBudgets(mappedOrcamentos);
    } catch (err) {
      throw err;
    }
  };

  const updateBudget = async (
    id: string,
    budget: Partial<Budget>,
  ): Promise<void> => {
    const payload: any = {};
    if (budget.limit) payload.valor = budget.limit;
    if (budget.month) {
      const [year, month] = budget.month.split("-");
      payload.mes = Number(month);
      payload.ano = Number(year);
    }
    if (budget.categoryId) payload.categoriaId = Number(budget.categoryId);

    try {
      await orcamentoService.update(Number(id), payload);
      // Recarregar orçamentos do backend
      const orcamentos = await orcamentoService.list();
      const mappedOrcamentos: Budget[] = (orcamentos as any[]).map((o) => ({
        id: String(o.id),
        categoryId: String(o.categoriaId ?? ""),
        categoryName: o.categoriaNome ?? "",
        categoryColor: o.categoriaColor ?? "#10B981",
        limit: Number(o.valor),
        spent: 0,
        month: `${o.ano}-${String(o.mes).padStart(2, "0")}`,
        visibility: o.grupoId ? "group" : "personal",
        groupId: o.grupoId ? String(o.grupoId) : undefined,
      }));
      setBudgets(mappedOrcamentos);
    } catch (err) {
      throw err;
    }
  };

  const deleteBudget = async (id: string): Promise<void> => {
    try {
      await orcamentoService.delete(Number(id));
      // Recarregar orçamentos do backend
      const orcamentos = await orcamentoService.list();
      const mappedOrcamentos: Budget[] = (orcamentos as any[]).map((o) => ({
        id: String(o.id),
        categoryId: String(o.categoriaId ?? ""),
        categoryName: o.categoriaNome ?? "",
        categoryColor: o.categoriaColor ?? "#10B981",
        limit: Number(o.valor),
        spent: 0,
        month: `${o.ano}-${String(o.mes).padStart(2, "0")}`,
        visibility: o.grupoId ? "group" : "personal",
        groupId: o.grupoId ? String(o.grupoId) : undefined,
      }));
      setBudgets(mappedOrcamentos);
    } catch (err) {
      throw err;
    }
  };

  const addGoal = async (
    goal: Omit<Goal, "id" | "completed">,
  ): Promise<void> => {
    const payload: any = {
      nome: goal.name,
      valorAlvo: goal.targetAmount,
      valorAtual: goal.currentAmount,
      prazo: goal.deadline,
      grupoId: goal.groupId ? Number(goal.groupId) : undefined,
    };

    try {
      await metasService.create(payload);
      // Recarregar metas do backend
      const metas = await metasService.list();
      const mappedMetas: Goal[] = (metas as any[]).map((m) => ({
        id: String(m.id),
        name: m.nome,
        targetAmount: Number(m.valorAlvo),
        currentAmount: Number(m.valorAtual ?? 0),
        deadline: m.prazo ? new Date(m.prazo).toISOString() : "2026-12-31",
        visibility: m.grupoId ? "group" : "personal",
        groupId: m.grupoId ? String(m.grupoId) : undefined,
        completed: m.concluida ?? false,
      }));
      setGoals(mappedMetas);
    } catch (err) {
      throw err;
    }
  };

  const updateGoal = async (id: string, goal: Partial<Goal>): Promise<void> => {
    const payload: any = {};
    if (goal.name) payload.nome = goal.name;
    if (goal.targetAmount) payload.valorAlvo = goal.targetAmount;
    if (goal.currentAmount !== undefined)
      payload.valorAtual = goal.currentAmount;
    if (goal.deadline) payload.prazo = goal.deadline;
    if (goal.completed !== undefined) payload.concluida = goal.completed;

    try {
      await metasService.update(Number(id), payload);
      // Recarregar metas do backend
      const metas = await metasService.list();
      const mappedMetas: Goal[] = (metas as any[]).map((m) => ({
        id: String(m.id),
        name: m.nome,
        targetAmount: Number(m.valorAlvo),
        currentAmount: Number(m.valorAtual ?? 0),
        deadline: m.prazo ? new Date(m.prazo).toISOString() : "2026-12-31",
        visibility: m.grupoId ? "group" : "personal",
        groupId: m.grupoId ? String(m.grupoId) : undefined,
        completed: m.concluida ?? false,
      }));
      setGoals(mappedMetas);
    } catch (err) {
      throw err;
    }
  };

  const deleteGoal = async (id: string): Promise<void> => {
    try {
      await metasService.delete(Number(id));
      // Recarregar metas do backend
      const metas = await metasService.list();
      const mappedMetas: Goal[] = (metas as any[]).map((m) => ({
        id: String(m.id),
        name: m.nome,
        targetAmount: Number(m.valorAlvo),
        currentAmount: Number(m.valorAtual ?? 0),
        deadline: m.prazo ? new Date(m.prazo).toISOString() : "2026-12-31",
        visibility: m.grupoId ? "group" : "personal",
        groupId: m.grupoId ? String(m.grupoId) : undefined,
        completed: m.concluida ?? false,
      }));
      setGoals(mappedMetas);
    } catch (err) {
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        categories,
        refreshCategories,
        refreshTransactions,
        refreshBudgets,
        refreshGoals,
        refreshGroups,
        addCategory,
        updateCategory,
        deleteCategory,
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        groups,
        addGroup,
        updateGroup,
        deleteGroup,
        addMembroGrupo,
        removeMembroGrupo,
        budgets,
        addBudget,
        updateBudget,
        deleteBudget,
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
