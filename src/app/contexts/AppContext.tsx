import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type TransactionType = 'income' | 'expense';
export type Visibility = 'personal' | 'group';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  visibility: Visibility;
  groupId?: string;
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
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  icon: string;
  members: GroupMember[];
}

export interface GroupMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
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
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  groups: Group[];
  addGroup: (group: Omit<Group, 'id'>) => void;
  updateGroup: (id: string, group: Partial<Group>) => void;
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'completed'>) => void;
  updateGoal: (id: string, goal: Partial<Goal>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Dados mock iniciais
const mockCategories: Category[] = [
  { id: '1', name: 'Salário', type: 'income', icon: '💰', color: '#10B981', visibility: 'personal' },
  { id: '2', name: 'Freelance', type: 'income', icon: '💼', color: '#059669', visibility: 'personal' },
  { id: '3', name: 'Alimentação', type: 'expense', icon: '🍔', color: '#EF4444', visibility: 'personal' },
  { id: '4', name: 'Transporte', type: 'expense', icon: '🚗', color: '#F97316', visibility: 'personal' },
  { id: '5', name: 'Lazer', type: 'expense', icon: '🎮', color: '#EC4899', visibility: 'personal' },
  { id: '6', name: 'Saúde', type: 'expense', icon: '🏥', color: '#8B5CF6', visibility: 'personal' },
  { id: '7', name: 'Educação', type: 'expense', icon: '📚', color: '#3B82F6', visibility: 'personal' },
  { id: '8', name: 'Moradia', type: 'expense', icon: '🏠', color: '#F59E0B', visibility: 'personal' },
];

const mockTransactions: Transaction[] = [
  {
    id: '1',
    type: 'income',
    amount: 5000,
    category: '1',
    categoryName: 'Salário',
    categoryColor: '#10B981',
    categoryIcon: '💰',
    description: 'Salário Janeiro',
    date: '2026-01-01',
    visibility: 'personal'
  },
  {
    id: '2',
    type: 'expense',
    amount: 450,
    category: '3',
    categoryName: 'Alimentação',
    categoryColor: '#EF4444',
    categoryIcon: '🍔',
    description: 'Supermercado',
    date: '2026-01-05',
    visibility: 'personal'
  },
  {
    id: '3',
    type: 'expense',
    amount: 200,
    category: '4',
    categoryName: 'Transporte',
    categoryColor: '#F97316',
    categoryIcon: '🚗',
    description: 'Combustível',
    date: '2026-01-10',
    visibility: 'personal'
  },
  {
    id: '4',
    type: 'expense',
    amount: 150,
    category: '5',
    categoryName: 'Lazer',
    categoryColor: '#EC4899',
    categoryIcon: '🎮',
    description: 'Cinema',
    date: '2026-01-15',
    visibility: 'personal'
  },
  {
    id: '5',
    type: 'income',
    amount: 1200,
    category: '2',
    categoryName: 'Freelance',
    categoryColor: '#059669',
    categoryIcon: '💼',
    description: 'Projeto Website',
    date: '2026-01-20',
    visibility: 'personal'
  },
  {
    id: '6',
    type: 'expense',
    amount: 1200,
    category: '8',
    categoryName: 'Moradia',
    categoryColor: '#F59E0B',
    categoryIcon: '🏠',
    description: 'Aluguel Janeiro',
    date: '2026-01-01',
    visibility: 'personal'
  },
  {
    id: '7',
    type: 'expense',
    amount: 300,
    category: '3',
    categoryName: 'Alimentação',
    categoryColor: '#EF4444',
    categoryIcon: '🍔',
    description: 'Restaurantes',
    date: '2026-01-12',
    visibility: 'personal'
  },
  {
    id: '8',
    type: 'expense',
    amount: 250,
    category: '7',
    categoryName: 'Educação',
    categoryColor: '#3B82F6',
    categoryIcon: '📚',
    description: 'Curso Online',
    date: '2026-01-18',
    visibility: 'personal'
  },
];

const mockGroups: Group[] = [
  {
    id: '1',
    name: 'Família Silva',
    description: 'Finanças da família',
    icon: '👨‍👩‍👧‍👦',
    members: [
      { id: '1', name: 'João Silva', email: 'joao@email.com', role: 'admin' },
      { id: '2', name: 'Maria Silva', email: 'maria@email.com', role: 'member' },
    ]
  },
  {
    id: '2',
    name: 'Casal',
    description: 'Despesas compartilhadas',
    icon: '💑',
    members: [
      { id: '1', name: 'João Silva', email: 'joao@email.com', role: 'admin' },
      { id: '3', name: 'Ana Costa', email: 'ana@email.com', role: 'admin' },
    ]
  },
];

const mockBudgets: Budget[] = [
  {
    id: '1',
    categoryId: '3',
    categoryName: 'Alimentação',
    categoryColor: '#EF4444',
    limit: 800,
    spent: 750,
    month: '2026-01',
    visibility: 'personal'
  },
  {
    id: '2',
    categoryId: '4',
    categoryName: 'Transporte',
    categoryColor: '#F97316',
    limit: 400,
    spent: 200,
    month: '2026-01',
    visibility: 'personal'
  },
  {
    id: '3',
    categoryId: '5',
    categoryName: 'Lazer',
    categoryColor: '#EC4899',
    limit: 300,
    spent: 150,
    month: '2026-01',
    visibility: 'personal'
  },
];

const mockGoals: Goal[] = [
  {
    id: '1',
    name: 'Notebook Novo',
    targetAmount: 3500,
    currentAmount: 2700,
    deadline: '2026-03-31',
    visibility: 'personal',
    completed: false
  },
  {
    id: '2',
    name: 'Viagem Férias',
    targetAmount: 5000,
    currentAmount: 1500,
    deadline: '2026-07-01',
    visibility: 'personal',
    completed: false
  },
  {
    id: '3',
    name: 'Reserva Emergência',
    targetAmount: 10000,
    currentAmount: 4500,
    deadline: '2026-12-31',
    visibility: 'personal',
    completed: false
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [groups, setGroups] = useState<Group[]>(mockGroups);
  const [budgets, setBudgets] = useState<Budget[]>(mockBudgets);
  const [goals, setGoals] = useState<Goal[]>(mockGoals);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory = {
      ...category,
      id: Date.now().toString()
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, category: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...category } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString()
    };
    setTransactions(prev => [newTransaction, ...prev]);

    // Atualizar orçamentos
    if (transaction.type === 'expense') {
      setBudgets(prev => prev.map(budget => {
        if (budget.categoryId === transaction.category) {
          return { ...budget, spent: budget.spent + transaction.amount };
        }
        return budget;
      }));
    }
  };

  const updateTransaction = (id: string, transaction: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...transaction } : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addGroup = (group: Omit<Group, 'id'>) => {
    const newGroup = {
      ...group,
      id: Date.now().toString()
    };
    setGroups(prev => [...prev, newGroup]);
  };

  const updateGroup = (id: string, group: Partial<Group>) => {
    setGroups(prev => prev.map(g => g.id === id ? { ...g, ...group } : g));
  };

  const addBudget = (budget: Omit<Budget, 'id' | 'spent'>) => {
    const newBudget = {
      ...budget,
      id: Date.now().toString(),
      spent: 0
    };
    setBudgets(prev => [...prev, newBudget]);
  };

  const updateBudget = (id: string, budget: Partial<Budget>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...budget } : b));
  };

  const addGoal = (goal: Omit<Goal, 'id' | 'completed'>) => {
    const newGoal = {
      ...goal,
      id: Date.now().toString(),
      completed: false
    };
    setGoals(prev => [...prev, newGoal]);
  };

  const updateGoal = (id: string, goal: Partial<Goal>) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...goal } : g));
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      categories,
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
      budgets,
      addBudget,
      updateBudget,
      goals,
      addGoal,
      updateGoal,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
