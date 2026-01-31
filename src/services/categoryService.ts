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
  groupId?: number;
  usuarioId?: number;
  type: 'income' | 'expense';
}

export const categoryService = {
  // Listar todas as categorias
  async list(): Promise<Category[]> {
    return api.get<Category[]>('/categorias');
  },

  // Listar categorias por tipo (usa query param `tipo` no backend)
  async listByType(type: 'income' | 'expense'): Promise<Category[]> {
    // Mapear tipos frontend para backend
    const tipo = type === 'income' ? 'RECEITA' : 'DESPESA';
    return api.get<Category[]>(`/categorias?tipo=${tipo}`);
  },

  // Buscar categoria por ID
  async getById(id: string): Promise<Category> {
    return api.get<Category>(`/categorias/${id}`);
  },

  // Criar nova categoria
  async create(data: CreateCategoryDto): Promise<Category> {
    // Converter payload simples; o backend espera `nome`, `tipo`, `icone?`, `cor?`
    const payload = {
      nome: data.name,
      tipo: data.type === 'income' ? 'RECEITA' : 'DESPESA',
      icone: data.icon,
      cor: data.color,
      grupoId: (data as any).groupId || (data as any).grupoId 
      ? parseInt((data as any).groupId || (data as any).grupoId, 10) // ← CONVERTER
      : undefined,
      usuarioId: (data as any).usuarioId ? parseInt((data as any).usuarioId, 10) : undefined,
    } as any;
    return api.post<Category>('/categorias', payload);
  },

  // Atualizar categoria
  async update(id: string, data: Partial<CreateCategoryDto>): Promise<Category> {
    const payload: any = {};
    if (data.name) payload.nome = data.name;
    if (data.type) payload.tipo = data.type === 'income' ? 'RECEITA' : 'DESPESA';
    if (data.icon) payload.icone = data.icon;
    if (data.color) payload.cor = data.color;
    return api.put<Category>(`/categorias/${id}`, payload);
  },

  // Deletar categoria
  async delete(id: string): Promise<void> {
    await api.delete(`/categorias/${id}`);
  },
};
