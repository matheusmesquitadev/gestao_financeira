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
  grupoId?: number; // Mantém grupoId pois pode ser especificado manualmente
}

export interface UpdateTransactionDto extends Partial<CreateTransactionDto> {
  id: string;
}

export const transactionService = {
  // Listar todas as transações do usuário logado
  async list(): Promise<Transaction[]> {
    return api.get<Transaction[]>('/transacoes');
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
    if (params.type) queryString.append('tipo', params.type === 'income' ? 'RECEITA' : 'DESPESA');

    return api.get<Transaction[]>(`/transacoes?${queryString.toString()}`);
  },

  // Buscar transação por ID
  async getById(id: string): Promise<Transaction> {
    return api.get<Transaction>(`/transacoes/${id}`);
  },

  // Criar nova transação
  async create(data: CreateTransactionDto): Promise<Transaction> {
    const payload = {
      tipo: data.type === 'income' ? 'RECEITA' : 'DESPESA',
      valor: data.amount,
      data: data.date,
      descricao: data.description,
      categoriaId: Number(data.category),
      grupoId: data.grupoId ? Number(data.grupoId) : undefined, // Mantém grupoId se especificado
    };
    return api.post<Transaction>('/transacoes', payload);
  },

  // Atualizar transação
  async update(id: string, data: Partial<CreateTransactionDto>): Promise<Transaction> {
    const payload: any = {};
    if (data.title) payload.titulo = data.title;
    if (data.amount) payload.valor = data.amount;
    if (data.date) payload.data = data.date;
    if (data.description) payload.descricao = data.description;
    if (data.category) payload.categoriaId = data.category;
    if (data.type) payload.tipo = data.type === 'income' ? 'RECEITA' : 'DESPESA';
    if (data.grupoId !== undefined) payload.grupoId = data.grupoId; // Permite atualizar grupoId
    return api.put<Transaction>(`/transacoes/${id}`, payload);
  },

  // Deletar transação
  async delete(id: string): Promise<void> {
    await api.delete(`/transacoes/${id}`);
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

    // Backend may expose dashboard/summary; try transacoes/summary if exists
    return api.get(`/transacoes/summary?${queryString.toString()}`);
  },
};
