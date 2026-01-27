import { api } from './api';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
  type: 'income' | 'expense';
}

export interface CreateCategoryDto {
  name: string;
  color: string;
  icon?: string;
  type: 'income' | 'expense';
}

export const categoryService = {
  // Listar todas as categorias
  async list(): Promise<Category[]> {
    const response = await api.get<{ categories: Category[] }>('/categories');
    return response.categories || [];
  },

  // Listar categorias por tipo
  async listByType(type: 'income' | 'expense'): Promise<Category[]> {
    const response = await api.get<{ categories: Category[] }>(`/categories?type=${type}`);
    return response.categories || [];
  },

  // Buscar categoria por ID
  async getById(id: string): Promise<Category> {
    return api.get<Category>(`/categories/${id}`);
  },

  // Criar nova categoria
  async create(data: CreateCategoryDto): Promise<Category> {
    return api.post<Category>('/categories', data);
  },

  // Atualizar categoria
  async update(id: string, data: Partial<CreateCategoryDto>): Promise<Category> {
    return api.put<Category>(`/categories/${id}`, data);
  },

  // Deletar categoria
  async delete(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
