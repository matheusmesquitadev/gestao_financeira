import { api } from './api';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: string;
  type: 'income' | 'expense';
  description?: string;
}

export interface CreateTransactionDto {
  title: string;
  amount: number;
  date: string;
  category: string;
  type: 'income' | 'expense';
  description?: string;
}

export interface UpdateTransactionDto extends Partial<CreateTransactionDto> {
  id: string;
}

export const transactionService = {
  // Listar todas as transações
  async list(): Promise<Transaction[]> {
    const response = await api.get<{ transactions: Transaction[] }>('/transactions');
    return response.transactions || [];
  },

  // Listar transações com filtros
  async listFiltered(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: 'income' | 'expense';
  }): Promise<Transaction[]> {
    const queryString = new URLSearchParams();
    if (params.startDate) queryString.append('startDate', params.startDate);
    if (params.endDate) queryString.append('endDate', params.endDate);
    if (params.category) queryString.append('category', params.category);
    if (params.type) queryString.append('type', params.type);

    const response = await api.get<{ transactions: Transaction[] }>(
      `/transactions?${queryString.toString()}`
    );
    return response.transactions || [];
  },

  // Buscar transação por ID
  async getById(id: string): Promise<Transaction> {
    return api.get<Transaction>(`/transactions/${id}`);
  },

  // Criar nova transação
  async create(data: CreateTransactionDto): Promise<Transaction> {
    return api.post<Transaction>('/transactions', data);
  },

  // Atualizar transação
  async update(id: string, data: Partial<CreateTransactionDto>): Promise<Transaction> {
    return api.put<Transaction>(`/transactions/${id}`, data);
  },

  // Deletar transação
  async delete(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },

  // Obter resumo de transações
  async getSummary(startDate?: string, endDate?: string): Promise<{
    totalIncome: number;
    totalExpense: number;
    balance: number;
  }> {
    const queryString = new URLSearchParams();
    if (startDate) queryString.append('startDate', startDate);
    if (endDate) queryString.append('endDate', endDate);

    return api.get(`/transactions/summary?${queryString.toString()}`);
  },
};
